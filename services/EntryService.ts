/**
 * EntryService — Handles CRUD operations for journal entries + AI processing
 */
import { supabase } from '../lib/supabase';
import type { Tables, TablesInsert } from '../lib/types';

export type Entry = Tables<'entries'>;
export type Chapter = Tables<'chapters'>;

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL!;

export const EntryService = {
    /**
     * Fetch all entries for the current user, ordered by newest first.
     */
    async getEntries(limit = 50): Promise<{ data: Entry[] | null; error: any }> {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return { data: null, error: new Error('Not authenticated') };

        return supabase
            .from('entries')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false })
            .limit(limit);
    },

    /**
     * Fetch a single entry by ID.
     */
    async getEntry(entryId: string): Promise<{ data: Entry | null; error: any }> {
        return supabase
            .from('entries')
            .select('*')
            .eq('id', entryId)
            .single();
    },

    /**
     * Create a new journal entry with raw text content.
     * Automatically assigns a chapter and triggers AI processing.
     */
    async createEntry(rawContent: string): Promise<{ data: Entry | null; error: any }> {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return { data: null, error: new Error('Not authenticated') };

        // Get or create current chapter
        const { data: chapterId, error: chapterError } = await supabase
            .rpc('get_or_create_current_chapter', { p_user_id: user.id });

        if (chapterError) {
            console.error('Chapter error:', chapterError);
        }

        // Insert the entry
        const entryInsert: TablesInsert<'entries'> = {
            user_id: user.id,
            raw_content: rawContent,
            chapter_id: chapterId ?? undefined,
        };

        const { data: entry, error } = await supabase
            .from('entries')
            .insert(entryInsert)
            .select()
            .single();

        if (entry && !error) {
            // Trigger AI processing in the background (don't await)
            EntryService.processEntryWithAI(entry.id).catch(console.error);
        }

        return { data: entry, error };
    },

    /**
     * Call the process-entry edge function to analyze and rewrite the entry.
     */
    async processEntryWithAI(entryId: string): Promise<void> {
        // Refresh to ensure valid token (getSession can return stale/null from SecureStore)
        const { data: { session } } = await supabase.auth.refreshSession();
        if (!session) {
            // Fallback: try getSession in case refresh fails but session exists
            const { data: { session: fallbackSession } } = await supabase.auth.getSession();
            if (!fallbackSession) return;
            return this._processEntryWithSession(entryId, fallbackSession.access_token);
        }
        return this._processEntryWithSession(entryId, session.access_token);
    },

    async _processEntryWithSession(entryId: string, accessToken: string): Promise<void> {
        try {
            const response = await fetch(
                `${SUPABASE_URL}/functions/v1/process-entry`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${accessToken}`,
                    },
                    body: JSON.stringify({ entry_id: entryId }),
                }
            );
            if (!response.ok) {
                console.error('AI processing error:', await response.text());
            }
        } catch (err) {
            console.error('AI processing fetch error:', err);
        }
    },

    /**
     * Update an existing entry (e.g., toggle favorite).
     */
    async updateEntry(entryId: string, updates: Partial<Entry>): Promise<{ data: Entry | null; error: any }> {
        return supabase
            .from('entries')
            .update(updates)
            .eq('id', entryId)
            .select()
            .single();
    },

    /**
     * Delete an entry.
     */
    async deleteEntry(entryId: string): Promise<{ error: any }> {
        return supabase
            .from('entries')
            .delete()
            .eq('id', entryId);
    },

    /**
     * Toggle favorite status on an entry.
     */
    async toggleFavorite(entryId: string, currentState: boolean): Promise<{ data: Entry | null; error: any }> {
        return EntryService.updateEntry(entryId, { favorite: !currentState });
    },

    /**
     * Fetch all chapters for the current user.
     */
    async getChapters(): Promise<{ data: Chapter[] | null; error: any }> {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return { data: null, error: new Error('Not authenticated') };

        return supabase
            .from('chapters')
            .select('*')
            .eq('user_id', user.id)
            .order('chapter_number', { ascending: true });
    },

    /**
     * Fetch entries for a specific chapter.
     */
    async getChapterEntries(chapterId: string): Promise<{ data: Entry[] | null; error: any }> {
        return supabase
            .from('entries')
            .select('*')
            .eq('chapter_id', chapterId)
            .order('created_at', { ascending: true });
    },

    /**
     * Transcribe audio via the transcribe-audio edge function.
     */
    async transcribeAudio(audioUri: string): Promise<{ transcription: string | null; error: any }> {
        // Refresh to ensure valid token (getSession can return stale/null from SecureStore)
        let accessToken: string | null = null;
        const { data: { session } } = await supabase.auth.refreshSession();
        if (session) {
            accessToken = session.access_token;
        } else {
            // Fallback: try getSession in case refresh fails but session exists
            const { data: { session: fallbackSession } } = await supabase.auth.getSession();
            if (fallbackSession) {
                accessToken = fallbackSession.access_token;
            }
        }
        if (!accessToken) return { transcription: null, error: new Error('Not authenticated') };

        try {
            // Determine file extension and MIME type from URI
            const extension = audioUri.split('.').pop()?.toLowerCase() || 'm4a';
            const mimeTypes: Record<string, string> = {
                'm4a': 'audio/m4a',
                'mp4': 'audio/mp4',
                '3gp': 'audio/3gpp',
                'aac': 'audio/aac',
                'wav': 'audio/wav',
                'webm': 'audio/webm',
            };
            const mimeType = mimeTypes[extension] || 'audio/m4a';

            // React Native FormData accepts { uri, name, type } objects for file uploads
            const formData = new FormData();
            formData.append('file', {
                uri: audioUri,
                name: `recording.${extension}`,
                type: mimeType,
            } as any);

            const transcribeResponse = await fetch(
                `${SUPABASE_URL}/functions/v1/transcribe-audio`,
                {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${accessToken}`,
                    },
                    body: formData,
                }
            );

            if (!transcribeResponse.ok) {
                throw new Error(await transcribeResponse.text());
            }

            const data = await transcribeResponse.json();
            return { transcription: data.text, error: null };
        } catch (err) {
            console.error('Transcription error:', err);
            return { transcription: null, error: err };
        }
    },
};
