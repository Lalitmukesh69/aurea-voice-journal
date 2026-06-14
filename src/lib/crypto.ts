/**
 * End-to-End Encryption Utilities for Aurea
 * 
 * Security Parameters (OWASP 2023 Compliant):
 * - Algorithm: AES-GCM (256-bit)
 * - Key Derivation: PBKDF2 with SHA-256
 * - PBKDF2 Iterations: 310,000 (OWASP 2023 recommendation)
 * - Salt Length: 16 bytes (128 bits)
 * - IV Length: 12 bytes (96 bits, optimal for AES-GCM)
 * - Derived Key Length: 256 bits
 * 
 * CRITICAL: Each encrypted field gets its own unique IV embedded in the JSON output.
 * This ensures AES-GCM nonce uniqueness requirements are met.
 */

// PBKDF2 Configuration - OWASP 2023 compliant
const PBKDF2_ITERATIONS = 310000;
const PBKDF2_HASH = 'SHA-256';
const SALT_LENGTH = 16; // 128 bits
const KEY_LENGTH = 256; // bits
const IV_LENGTH = 12; // 96 bits, optimal for AES-GCM

// Key check constant for verification
const KEY_CHECK_PLAINTEXT = 'AUREA_KEY_CHECK_V1';

/**
 * Encrypted data format - each field stores both IV and ciphertext as JSON
 */
export interface EncryptedData {
  iv: string;         // Base64-encoded IV unique to this field
  ciphertext: string; // Base64-encoded encrypted data
}

/**
 * Parse encrypted JSON string to EncryptedData object
 */
export function parseEncryptedData(jsonString: string): EncryptedData | null {
  try {
    const parsed = JSON.parse(jsonString);
    if (parsed && typeof parsed.iv === 'string' && typeof parsed.ciphertext === 'string') {
      return parsed as EncryptedData;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Stringify EncryptedData object to JSON string for storage
 */
export function stringifyEncryptedData(data: EncryptedData): string {
  return JSON.stringify(data);
}

/**
 * Convert ArrayBuffer to Base64 string
 */
export function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

/**
 * Convert Base64 string to ArrayBuffer
 */
export function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

/**
 * Generate a cryptographically random salt
 * Length: 16 bytes (128 bits) per OWASP recommendation
 */
export function generateSalt(): Uint8Array {
  return crypto.getRandomValues(new Uint8Array(SALT_LENGTH));
}

/**
 * Generate a random 256-bit Master Key
 * This key is generated client-side and never sent to the server
 */
export async function generateMasterKey(): Promise<CryptoKey> {
  return crypto.subtle.generateKey(
    { name: 'AES-GCM', length: KEY_LENGTH },
    true, // extractable - needed to wrap/unwrap
    ['encrypt', 'decrypt']
  );
}

/**
 * Derive a wrapping key from user's PIN using PBKDF2
 * 
 * Security Parameters:
 * - Hash: SHA-256
 * - Iterations: 310,000 (OWASP 2023 minimum for password hashing)
 * - Salt: 16 bytes (128 bits)
 * - Output: 256-bit AES-KW key
 */
async function deriveKeyFromPin(pin: string, salt: Uint8Array): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  const pinData = encoder.encode(pin);

  // Import PIN as raw key material
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    pinData,
    'PBKDF2',
    false,
    ['deriveKey']
  );

  // Derive AES-GCM key using PBKDF2 with strong parameters
  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt as unknown as BufferSource,
      iterations: PBKDF2_ITERATIONS,
      hash: PBKDF2_HASH,
    },
    keyMaterial,
    { name: 'AES-GCM', length: KEY_LENGTH },
    false,
    ['wrapKey', 'unwrapKey']
  );
}

/**
 * Wrap (encrypt) the master key with the PIN-derived key
 * Uses AES-GCM for key wrapping
 */
export async function wrapMasterKey(
  masterKey: CryptoKey,
  pin: string,
  salt: Uint8Array
): Promise<{ wrappedKey: string; iv: string }> {
  const wrappingKey = await deriveKeyFromPin(pin, salt);
  const iv = crypto.getRandomValues(new Uint8Array(IV_LENGTH));

  const wrappedKeyBuffer = await crypto.subtle.wrapKey(
    'raw' as const,
    masterKey,
    wrappingKey,
    { name: 'AES-GCM', iv: iv }
  );

  return {
    wrappedKey: arrayBufferToBase64(wrappedKeyBuffer),
    iv: arrayBufferToBase64(iv.buffer)
  };
}

/**
 * Unwrap (decrypt) the master key using the PIN
 */
export async function unwrapMasterKey(
  wrappedKeyBase64: string,
  ivBase64: string,
  pin: string,
  salt: Uint8Array
): Promise<CryptoKey> {
  const wrappingKey = await deriveKeyFromPin(pin, salt);
  const wrappedKey = base64ToArrayBuffer(wrappedKeyBase64);
  const iv = new Uint8Array(base64ToArrayBuffer(ivBase64));

  return crypto.subtle.unwrapKey(
    'raw',
    wrappedKey,
    wrappingKey,
    { name: 'AES-GCM', iv: iv },
    { name: 'AES-GCM', length: KEY_LENGTH },
    true,
    ['encrypt', 'decrypt']
  );
}

/**
 * Generate a key check value to verify PIN correctness
 * Uses a random IV (not deterministic) for better security
 */
export async function generateKeyCheck(masterKey: CryptoKey): Promise<string> {
  const encoder = new TextEncoder();
  const checkData = encoder.encode(KEY_CHECK_PLAINTEXT);
  const iv = crypto.getRandomValues(new Uint8Array(IV_LENGTH));

  const encrypted = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: iv },
    masterKey,
    checkData
  );

  // Combine IV and ciphertext for storage
  const combined = new Uint8Array(iv.length + encrypted.byteLength);
  combined.set(iv);
  combined.set(new Uint8Array(encrypted), iv.length);

  return arrayBufferToBase64(combined.buffer);
}

/**
 * Verify a key check value to confirm the master key is correct
 */
export async function verifyKeyCheck(masterKey: CryptoKey, storedCheck: string): Promise<boolean> {
  try {
    const combined = new Uint8Array(base64ToArrayBuffer(storedCheck));
    const iv = combined.slice(0, IV_LENGTH);
    const ciphertext = combined.slice(IV_LENGTH);

    const decrypted = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      masterKey,
      ciphertext
    );

    const decoder = new TextDecoder();
    return decoder.decode(decrypted) === KEY_CHECK_PLAINTEXT;
  } catch {
    return false;
  }
}

/**
 * Encrypt data using AES-GCM
 * 
 * CRITICAL: Each call generates a unique IV. The returned object contains
 * both IV and ciphertext - store as JSON string in database.
 * 
 * Returns: EncryptedData object with embedded IV and ciphertext
 */
export async function encryptData(
  plaintext: string,
  masterKey: CryptoKey
): Promise<EncryptedData> {
  const encoder = new TextEncoder();
  const data = encoder.encode(plaintext);
  
  // Generate unique IV for this encryption operation
  const iv = crypto.getRandomValues(new Uint8Array(IV_LENGTH));

  const encrypted = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    masterKey,
    data
  );

  return {
    iv: arrayBufferToBase64(iv.buffer),
    ciphertext: arrayBufferToBase64(encrypted),
  };
}

/**
 * Decrypt data using AES-GCM
 * 
 * Accepts either:
 * 1. EncryptedData object (new format)
 * 2. JSON string containing iv and ciphertext (stored format)
 */
export async function decryptData(
  encryptedInput: EncryptedData | string,
  masterKey: CryptoKey
): Promise<string> {
  let encrypted: EncryptedData;
  
  if (typeof encryptedInput === 'string') {
    const parsed = parseEncryptedData(encryptedInput);
    if (!parsed) {
      throw new Error('Invalid encrypted data format');
    }
    encrypted = parsed;
  } else {
    encrypted = encryptedInput;
  }

  const iv = new Uint8Array(base64ToArrayBuffer(encrypted.iv));
  const ciphertext = base64ToArrayBuffer(encrypted.ciphertext);

  const decrypted = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    masterKey,
    ciphertext
  );

  const decoder = new TextDecoder();
  return decoder.decode(decrypted);
}

/**
 * Legacy decryption support for entries using shared IV format (v1)
 * This handles the old format where IV was stored separately
 */
export async function decryptDataLegacy(
  ciphertext: string,
  iv: string,
  masterKey: CryptoKey
): Promise<string> {
  const ivArray = new Uint8Array(base64ToArrayBuffer(iv));
  const ciphertextArray = base64ToArrayBuffer(ciphertext);

  const decrypted = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: ivArray },
    masterKey,
    ciphertextArray
  );

  const decoder = new TextDecoder();
  return decoder.decode(decrypted);
}

/**
 * Export master key to raw bytes (for local storage)
 */
export async function exportKey(key: CryptoKey): Promise<ArrayBuffer> {
  return crypto.subtle.exportKey('raw', key);
}

/**
 * Import master key from raw bytes
 */
export async function importKey(keyData: ArrayBuffer): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    'raw',
    keyData,
    { name: 'AES-GCM', length: KEY_LENGTH },
    true,
    ['encrypt', 'decrypt']
  );
}

// IndexedDB storage for session key persistence
const DB_NAME = 'aurea_vault';
const STORE_NAME = 'keys';
const KEY_ID = 'master_key';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
  });
}

export async function storeKeyLocally(key: CryptoKey): Promise<void> {
  const db = await openDB();
  const keyData = await exportKey(key);
  
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.put({ id: KEY_ID, keyData: arrayBufferToBase64(keyData) });
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
}

export async function getStoredKey(): Promise<CryptoKey | null> {
  try {
    const db = await openDB();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get(KEY_ID);
      
      request.onerror = () => reject(request.error);
      request.onsuccess = async () => {
        if (request.result?.keyData) {
          const keyData = base64ToArrayBuffer(request.result.keyData);
          const key = await importKey(keyData);
          resolve(key);
        } else {
          resolve(null);
        }
      };
    });
  } catch {
    return null;
  }
}

export async function clearStoredKey(): Promise<void> {
  try {
    const db = await openDB();
    
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.delete(KEY_ID);
      
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  } catch {
    // Ignore errors when clearing
  }
}
