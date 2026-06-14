import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import {
  generateMasterKey,
  generateSalt,
  wrapMasterKey,
  unwrapMasterKey,
  generateKeyCheck,
  verifyKeyCheck,
  clearStoredKey,
  encryptData,
  decryptData,
  decryptDataLegacy,
  stringifyEncryptedData,
  arrayBufferToBase64,
  base64ToArrayBuffer,
} from '@/lib/crypto';

/**
 * Encryption Context
 * 
 * Implements the Aurea E2EE Security Model per PRD v2.0:
 * 
 * Architecture:
 * - Single Master Key: Generated ONCE during onboarding, encrypted with user PIN
 * - Zero-Knowledge: Backend only stores encrypted (wrapped) master key
 * - Session-Based: Key lives in memory only, cleared on refresh/logout
 * 
 * Key Hierarchy:
 * User PIN (6 digits) → PBKDF2 (SHA-256, 310k iters, salt) → Wrapping Key (KEK)
 * Wrapping Key → AES-GCM → Encrypted Master Key (stored in DB)
 * Master Key → AES-GCM → Journal Data
 * 
 * Session Behavior (Web):
 * - Login: Ask PIN
 * - PIN correct: Unlock vault (key in memory)
 * - Refresh: Lock vault (key cleared)
 * - Logout: Clear key
 * - 5 wrong attempts: Backoff + reset
 */

interface EncryptionContextType {
  isUnlocked: boolean;
  isEncryptionSetup: boolean;
  isLoading: boolean;
  setupEncryption: (pin: string) => Promise<boolean>;
  unlockVault: (pin: string) => Promise<boolean>;
  lockVault: () => Promise<void>;
  // New format: returns JSON string with embedded IV
  encrypt: (text: string) => Promise<string | null>;
  // New format: accepts JSON string with embedded IV
  decrypt: (encryptedJson: string) => Promise<string | null>;
  // Legacy format: for old entries with separate IV
  decryptLegacy: (ciphertext: string, iv: string) => Promise<string | null>;
}

const EncryptionContext = createContext<EncryptionContextType | undefined>(undefined);

export function EncryptionProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  
  // Master key lives ONLY in memory - never persisted on web per PRD
  const [masterKey, setMasterKey] = useState<CryptoKey | null>(null);
  const [isEncryptionSetup, setIsEncryptionSetup] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  
  // Track if we've initialized for this session to prevent re-checking
  const hasCheckedRef = useRef(false);
  const currentUserRef = useRef<string | null>(null);

  // Clear any persisted keys on mount - Web should NOT persist keys between sessions
  // PRD: "Refresh → Lock vault"
  useEffect(() => {
    // Clear any previously stored keys from IndexedDB
    // This ensures fresh session on every page load per PRD requirements
    clearStoredKey().catch(() => {
      // Ignore errors - IndexedDB may not exist yet
    });
  }, []);

  // Check encryption status on user change
  useEffect(() => {
    const checkEncryptionStatus = async () => {
      // Reset on user change
      if (currentUserRef.current !== user?.id) {
        hasCheckedRef.current = false;
        setMasterKey(null);
        currentUserRef.current = user?.id || null;
      }

      if (!user) {
        setIsLoading(false);
        setIsEncryptionSetup(false);
        setMasterKey(null);
        return;
      }

      // Prevent multiple checks for the same user in same session
      if (hasCheckedRef.current) {
        setIsLoading(false);
        return;
      }

      setIsLoading(true);

      try {
        // Check if user has encryption set up (has wrapped master key)
        const { data: profile } = await supabase
          .from('profiles')
          .select('encrypted_master_key, encryption_salt, encryption_key_check')
          .eq('user_id', user.id)
          .maybeSingle();

        const hasEncryption = !!(profile?.encrypted_master_key && profile?.encryption_salt);
        setIsEncryptionSetup(hasEncryption);
        hasCheckedRef.current = true;

        // IMPORTANT: Do NOT try to restore key from storage
        // Per PRD: Web session requires PIN entry on every refresh
        // masterKey stays null until user enters PIN via UnlockVaultModal
        
      } catch (error) {
        console.error('Error checking encryption status:', error);
      } finally {
        setIsLoading(false);
      }
    };

    checkEncryptionStatus();
  }, [user]);

  /**
   * Setup encryption for first time (during onboarding ONLY)
   * 
   * This creates the SINGLE master key that will be used for ALL entries.
   * The master key is encrypted with the user's PIN and stored in DB.
   * 
   * CRITICAL: This should only be called ONCE per user during onboarding.
   * Calling it again would create a NEW key, making old entries unreadable.
   */
  const setupEncryption = useCallback(async (pin: string): Promise<boolean> => {
    if (!user) return false;

    try {
      // SAFETY CHECK: Prevent accidental key regeneration
      // If user already has encryption set up, don't create a new key
      const { data: existingProfile } = await supabase
        .from('profiles')
        .select('encrypted_master_key, encryption_salt')
        .eq('user_id', user.id)
        .maybeSingle();

      if (existingProfile?.encrypted_master_key && existingProfile?.encryption_salt) {
        console.warn('Encryption already set up - refusing to regenerate key');
        // Instead, try to unlock with the provided PIN
        return await unlockVault(pin);
      }

      // Generate new master key (this happens ONLY ONCE per user)
      const newMasterKey = await generateMasterKey();
      
      // Generate salt (16 bytes per OWASP recommendation)
      const salt = generateSalt();
      
      // Wrap (encrypt) the master key with the PIN
      const { wrappedKey, iv } = await wrapMasterKey(newMasterKey, pin, salt);
      
      // Generate key check value for PIN verification
      const keyCheck = await generateKeyCheck(newMasterKey);
      
      // Store wrapped key and salt in database
      // Format: wrappedKey:iv (both needed for unwrapping)
      const { error } = await supabase
        .from('profiles')
        .upsert(
          {
            user_id: user.id,
            encrypted_master_key: `${wrappedKey}:${iv}`,
            encryption_salt: arrayBufferToBase64(salt.buffer as ArrayBuffer),
            encryption_key_check: keyCheck,
          },
          { onConflict: 'user_id' }
        );

      if (error) throw error;

      // Store key in memory for this session (NOT in IndexedDB for web)
      setMasterKey(newMasterKey);
      setIsEncryptionSetup(true);

      return true;
    } catch (error) {
      console.error('Error setting up encryption:', error);
      return false;
    }
  }, [user]);

  /**
   * Unlock vault with PIN
   * 
   * Uses the EXISTING wrapped master key from the database.
   * The PIN is used to derive a wrapping key which decrypts the master key.
   * 
   * Key verification uses the key_check value - if decryption succeeds
   * and produces the expected plaintext, the PIN is correct.
   */
  const unlockVault = useCallback(async (pin: string): Promise<boolean> => {
    if (!user) return false;

    try {
      // Fetch encryption data from database
      const { data: profile } = await supabase
        .from('profiles')
        .select('encrypted_master_key, encryption_salt, encryption_key_check')
        .eq('user_id', user.id)
        .maybeSingle();

      if (!profile?.encrypted_master_key || !profile?.encryption_salt) {
        console.error('No encryption data found - user needs to complete onboarding');
        return false;
      }

      // Parse wrapped key and IV
      const [wrappedKey, iv] = profile.encrypted_master_key.split(':');
      if (!wrappedKey || !iv) {
        console.error('Invalid encrypted_master_key format');
        return false;
      }

      const saltBuffer = base64ToArrayBuffer(profile.encryption_salt);
      const salt = new Uint8Array(saltBuffer as ArrayBuffer);

      // Attempt to unwrap the master key with the provided PIN
      // This will throw if PIN is wrong (decryption fails)
      let unwrappedKey: CryptoKey;
      try {
        unwrappedKey = await unwrapMasterKey(wrappedKey, iv, pin, salt);
      } catch (unwrapError) {
        console.error('Failed to unwrap key - likely wrong PIN');
        return false;
      }

      // Verify the key is correct using key check
      if (profile.encryption_key_check) {
        const isValid = await verifyKeyCheck(unwrappedKey, profile.encryption_key_check);
        if (!isValid) {
          console.error('Key verification failed - PIN incorrect');
          return false;
        }
      }

      // Store key in memory ONLY (not IndexedDB for web per PRD)
      setMasterKey(unwrappedKey);

      return true;
    } catch (error) {
      console.error('Error unlocking vault:', error);
      return false;
    }
  }, [user]);

  /**
   * Lock vault (clear key from memory)
   * Called on logout or when user explicitly locks
   */
  const lockVault = useCallback(async (): Promise<void> => {
    // Clear from memory
    setMasterKey(null);
    // Clear from IndexedDB (safety measure)
    await clearStoredKey();
  }, []);

  /**
   * Encrypt data - returns JSON string with embedded IV (new format)
   * 
   * Each field gets its own unique IV embedded in the JSON output.
   * Format: {"iv": "base64", "ciphertext": "base64"}
   */
  const encrypt = useCallback(async (text: string): Promise<string | null> => {
    if (!masterKey) {
      console.error('Cannot encrypt: vault is locked');
      return null;
    }
    
    try {
      const encrypted = await encryptData(text, masterKey);
      // Return as JSON string for database storage
      return stringifyEncryptedData(encrypted);
    } catch (error) {
      console.error('Encryption error:', error);
      return null;
    }
  }, [masterKey]);

  /**
   * Decrypt data - accepts JSON string with embedded IV (new format)
   */
  const decrypt = useCallback(async (encryptedJson: string): Promise<string | null> => {
    if (!masterKey) {
      console.error('Cannot decrypt: vault is locked');
      return null;
    }
    
    try {
      return await decryptData(encryptedJson, masterKey);
    } catch (error) {
      console.error('Decryption error:', error);
      return null;
    }
  }, [masterKey]);

  /**
   * Legacy decrypt - for old entries with separate IV column
   */
  const decryptLegacy = useCallback(async (ciphertext: string, iv: string): Promise<string | null> => {
    if (!masterKey) {
      console.error('Cannot decrypt legacy: vault is locked');
      return null;
    }
    
    try {
      return await decryptDataLegacy(ciphertext, iv, masterKey);
    } catch (error) {
      console.error('Legacy decryption error:', error);
      return null;
    }
  }, [masterKey]);

  return (
    <EncryptionContext.Provider
      value={{
        isUnlocked: !!masterKey,
        isEncryptionSetup,
        isLoading,
        setupEncryption,
        unlockVault,
        lockVault,
        encrypt,
        decrypt,
        decryptLegacy
      }}
    >
      {children}
    </EncryptionContext.Provider>
  );
}

export function useEncryption() {
  const context = useContext(EncryptionContext);
  if (context === undefined) {
    throw new Error('useEncryption must be used within an EncryptionProvider');
  }
  return context;
}
