
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';

const VAULT_PIN_HASH_KEY = 'aurea_vault_pin_hash';
const VAULT_SALT_KEY = 'aurea_vault_salt';

// In-memory: active PIN hash (cleared on app close/lock)
let activeKeyHash: string | null = null;

export const VaultService = {
    /**
     * Initializes the vault with a user PIN.
     * Hashes the PIN with a salt and stores both for future verification.
     */
    async initializeVault(pin: string): Promise<boolean> {
        try {
            // 1. Generate a random salt
            const salt = await Crypto.digestStringAsync(
                Crypto.CryptoDigestAlgorithm.SHA256,
                Math.random().toString() + Date.now().toString()
            );

            // 2. Derive key hash from PIN + Salt
            const keyHash = await Crypto.digestStringAsync(
                Crypto.CryptoDigestAlgorithm.SHA256,
                salt + pin
            );

            // 3. Store salt and hashed PIN
            await SecureStore.setItemAsync(VAULT_SALT_KEY, salt);
            await SecureStore.setItemAsync(VAULT_PIN_HASH_KEY, keyHash);

            // 4. Set active key in memory
            activeKeyHash = keyHash;
            return true;
        } catch (e) {
            console.error('Vault initialization failed', e);
            return false;
        }
    },

    /**
     * Unlocks the vault by verifying the PIN.
     */
    async unlockVault(pin: string): Promise<boolean> {
        try {
            const salt = await SecureStore.getItemAsync(VAULT_SALT_KEY);
            const storedHash = await SecureStore.getItemAsync(VAULT_PIN_HASH_KEY);

            if (!salt || !storedHash) {
                return false; // Vault not initialized
            }

            // Derive hash again and compare
            const keyHash = await Crypto.digestStringAsync(
                Crypto.CryptoDigestAlgorithm.SHA256,
                salt + pin
            );

            if (keyHash === storedHash) {
                activeKeyHash = keyHash;
                return true;
            }
            return false;
        } catch (e) {
            return false;
        }
    },

    /**
     * Encrypts text using a simple approach (frontend prototype).
     * Will be replaced with proper encryption when backend is added.
     */
    encrypt(text: string): string {
        if (!activeKeyHash) throw new Error('Vault is locked');
        // Simple Base64 encoding for prototype — replace with real encryption later
        const encoded = btoa(
            encodeURIComponent(text)
                .replace(/%([0-9A-F]{2})/g, (_, p1) =>
                    String.fromCharCode(parseInt(p1, 16))
                )
        );
        return encoded;
    },

    /**
     * Decrypts text using the prototype approach.
     */
    decrypt(cipherText: string): string {
        if (!activeKeyHash) throw new Error('Vault is locked');
        try {
            const decoded = decodeURIComponent(
                atob(cipherText)
                    .split('')
                    .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
                    .join('')
            );
            return decoded;
        } catch {
            return cipherText;
        }
    },

    /**
     * Locks the vault (clears memory).
     */
    lockVault() {
        activeKeyHash = null;
    },

    /**
     * Checks if vault is initialized.
     */
    async isVaultInitialized(): Promise<boolean> {
        const hash = await SecureStore.getItemAsync(VAULT_PIN_HASH_KEY);
        return !!hash;
    },

    /**
     * Checks if vault is currently unlocked.
     */
    isUnlocked(): boolean {
        return !!activeKeyHash;
    }
};
