import { createClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';
import type { Database } from './types';

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error(
        'Missing Supabase environment variables. ' +
        'Make sure EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY are set in your .env file.'
    );
}

// ─── Chunked SecureStore Adapter ─────────────────────────────
// expo-secure-store has a 2048-byte limit per value on some platforms.
// Supabase JWT session strings commonly exceed this.
// This adapter transparently chunks large values across multiple keys.

const CHUNK_SIZE = 2000; // Leave margin below 2048 limit

const ChunkedSecureStoreAdapter = {
    async getItem(key: string): Promise<string | null> {
        // Try reading the value directly first (non-chunked / small value)
        const value = await SecureStore.getItemAsync(key);
        if (value === null) return null;

        // Check if this is a chunked value (we store a marker)
        if (!value.startsWith('__chunked__:')) {
            return value;
        }

        // It's chunked — the marker contains the chunk count
        const chunkCount = parseInt(value.replace('__chunked__:', ''), 10);
        const chunks: string[] = [];

        for (let i = 0; i < chunkCount; i++) {
            const chunk = await SecureStore.getItemAsync(`${key}_chunk_${i}`);
            if (chunk === null) {
                // Corrupted — a chunk is missing. Clear everything.
                await this.removeItem(key);
                return null;
            }
            chunks.push(chunk);
        }

        return chunks.join('');
    },

    async setItem(key: string, value: string): Promise<void> {
        // Clean up any previous chunks before writing
        await this._removeChunks(key);

        if (value.length <= CHUNK_SIZE) {
            // Small enough to store directly
            await SecureStore.setItemAsync(key, value);
            return;
        }

        // Split into chunks
        const chunks: string[] = [];
        for (let i = 0; i < value.length; i += CHUNK_SIZE) {
            chunks.push(value.substring(i, i + CHUNK_SIZE));
        }

        // Store the chunk marker in the main key
        await SecureStore.setItemAsync(key, `__chunked__:${chunks.length}`);

        // Store each chunk
        for (let i = 0; i < chunks.length; i++) {
            await SecureStore.setItemAsync(`${key}_chunk_${i}`, chunks[i]);
        }
    },

    async removeItem(key: string): Promise<void> {
        await this._removeChunks(key);
        await SecureStore.deleteItemAsync(key);
    },

    async _removeChunks(key: string): Promise<void> {
        // Read current value to determine if chunks exist
        try {
            const value = await SecureStore.getItemAsync(key);
            if (value && value.startsWith('__chunked__:')) {
                const chunkCount = parseInt(value.replace('__chunked__:', ''), 10);
                for (let i = 0; i < chunkCount; i++) {
                    await SecureStore.deleteItemAsync(`${key}_chunk_${i}`);
                }
            }
        } catch {
            // Ignore errors during cleanup
        }
    },
};

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
        storage: ChunkedSecureStoreAdapter,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
    },
});
