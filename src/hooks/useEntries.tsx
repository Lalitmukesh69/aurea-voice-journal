import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { useToast } from '@/hooks/use-toast';
import { useProfile } from './useProfile';
import { useEncryption } from '@/contexts/EncryptionContext';
import { parseEncryptedData } from '@/lib/crypto';

export interface Entry {
  id: string;
  user_id: string;
  raw_content: string;
  rewritten_content: string | null;
  title: string | null;
  mood_score: number | null;
  mood_label: string | null;
  mood_emoji: string | null;
  tags: string[];
  chapter_id: string | null;
  auri_insight: string | null;
  favorite: boolean;
  created_at: string;
  updated_at: string;
}

export interface Chapter {
  id: string;
  user_id: string;
  chapter_name: string;
  chapter_number: number;
  start_date: string;
  end_date: string | null;
  summary: string | null;
  entry_count: number;
  is_complete: boolean;
  created_at: string;
}

interface EncryptedEntryRow {
  id: string;
  user_id: string;
  raw_content: string;
  rewritten_content: string | null;
  title: string | null;
  mood_score: number | null;
  mood_label: string | null;
  mood_emoji: string | null;
  tags: string[];
  chapter_id: string | null;
  auri_insight: string | null;
  favorite: boolean;
  created_at: string;
  updated_at: string;
  // Encrypted fields (JSON format with embedded IV, or legacy format)
  title_encrypted: string | null;
  raw_content_encrypted: string | null;
  rewritten_content_encrypted: string | null;
  auri_insight_encrypted: string | null;
  encryption_iv: string | null; // Legacy: shared IV for old entries
}

// Session-level cache to avoid showing skeleton on every navigation
// This persists across component remounts within the same session
const entriesCache: {
  entries: Entry[];
  chapters: Chapter[];
  hasLoaded: boolean;
  userId: string | null;
} = {
  entries: [],
  chapters: [],
  hasLoaded: false,
  userId: null,
};

export function useEntries() {
  const { user } = useAuth();
  const { profile } = useProfile();
  const { toast } = useToast();
  const { encrypt, decrypt, decryptLegacy, isUnlocked, isEncryptionSetup } = useEncryption();
  
  // Initialize from cache if available for the same user
  const [entries, setEntries] = useState<Entry[]>(() => 
    entriesCache.userId === user?.id ? entriesCache.entries : []
  );
  const [chapters, setChapters] = useState<Chapter[]>(() =>
    entriesCache.userId === user?.id ? entriesCache.chapters : []
  );
  // Only show loading if we haven't loaded for this user yet
  const [loading, setLoading] = useState(() => 
    !(entriesCache.hasLoaded && entriesCache.userId === user?.id)
  );
  const [processing, setProcessing] = useState(false);

  // Sync entries to cache whenever they change
  useEffect(() => {
    if (user && entries.length > 0) {
      entriesCache.entries = entries;
      entriesCache.userId = user.id;
    }
  }, [entries, user]);

  // Sync chapters to cache
  useEffect(() => {
    if (user && chapters.length >= 0 && entriesCache.userId === user.id) {
      entriesCache.chapters = chapters;
    }
  }, [chapters, user]);

  // Helper to detect if encrypted field is new JSON format or legacy format
  const isJsonEncryptedFormat = (value: string | null): boolean => {
    if (!value) return false;
    return parseEncryptedData(value) !== null;
  };

  // Decrypt a single field - handles both new JSON format and legacy format
  const decryptField = useCallback(async (
    encryptedValue: string | null, 
    legacyIv: string | null
  ): Promise<string | null> => {
    if (!encryptedValue) return null;

    // Try new JSON format first
    if (isJsonEncryptedFormat(encryptedValue)) {
      return await decrypt(encryptedValue);
    }

    // Fall back to legacy format with shared IV
    if (legacyIv) {
      return await decryptLegacy(encryptedValue, legacyIv);
    }

    return null;
  }, [decrypt, decryptLegacy]);

  // Decrypt a single entry
  // IMPORTANT: This function is called when fetching entries after vault unlock
  // It checks if encrypted fields exist and attempts decryption
  const decryptEntry = useCallback(async (row: EncryptedEntryRow): Promise<Entry> => {
    // Check if this entry has encrypted content
    const hasEncryptedTitle = !!row.title_encrypted;
    const hasEncryptedRawContent = !!row.raw_content_encrypted;
    const hasEncryptedRewrittenContent = !!row.rewritten_content_encrypted;
    const hasEncryptedAuriInsight = !!row.auri_insight_encrypted;
    const hasAnyEncryption = hasEncryptedTitle || hasEncryptedRawContent;
    
    // If entry has encrypted content and vault is unlocked, attempt decryption
    if (hasAnyEncryption && isUnlocked) {
      try {
        // Decrypt all encrypted fields in parallel
        const [title, rawContent, rewrittenContent, auriInsight] = await Promise.all([
          hasEncryptedTitle ? decryptField(row.title_encrypted, row.encryption_iv) : Promise.resolve(row.title),
          hasEncryptedRawContent ? decryptField(row.raw_content_encrypted, row.encryption_iv) : Promise.resolve(row.raw_content),
          hasEncryptedRewrittenContent ? decryptField(row.rewritten_content_encrypted, row.encryption_iv) : Promise.resolve(row.rewritten_content),
          hasEncryptedAuriInsight ? decryptField(row.auri_insight_encrypted, row.encryption_iv) : Promise.resolve(row.auri_insight)
        ]);

        return {
          id: row.id,
          user_id: row.user_id,
          // Use decrypted content, with clear fallback message if decryption failed
          raw_content: rawContent || '[Unable to decrypt content]',
          rewritten_content: rewrittenContent || null,
          title: title || '[Untitled]',
          mood_score: row.mood_score,
          mood_label: row.mood_label,
          mood_emoji: row.mood_emoji,
          tags: row.tags || [],
          chapter_id: row.chapter_id,
          auri_insight: auriInsight || null,
          favorite: row.favorite || false,
          created_at: row.created_at,
          updated_at: row.updated_at
        };
      } catch (error) {
        console.error('Failed to decrypt entry:', row.id, error);
        // Return with placeholder text if decryption fails completely
        return {
          id: row.id,
          user_id: row.user_id,
          raw_content: '[Decryption failed - please try unlocking again]',
          rewritten_content: null,
          title: '[Encrypted Entry]',
          mood_score: row.mood_score,
          mood_label: row.mood_label,
          mood_emoji: row.mood_emoji,
          tags: row.tags || [],
          chapter_id: row.chapter_id,
          auri_insight: null,
          favorite: row.favorite || false,
          created_at: row.created_at,
          updated_at: row.updated_at
        };
      }
    }

    // If vault is locked but entry has encryption, show locked message
    if (hasAnyEncryption && !isUnlocked) {
      return {
        id: row.id,
        user_id: row.user_id,
        raw_content: '[Vault locked - enter PIN to view]',
        rewritten_content: null,
        title: '[Locked Entry]',
        mood_score: row.mood_score,
        mood_label: row.mood_label,
        mood_emoji: row.mood_emoji,
        tags: row.tags || [],
        chapter_id: row.chapter_id,
        auri_insight: null,
        favorite: row.favorite || false,
        created_at: row.created_at,
        updated_at: row.updated_at
      };
    }

    // Return unencrypted entry as-is (legacy entries without encryption)
    return {
      id: row.id,
      user_id: row.user_id,
      raw_content: row.raw_content,
      rewritten_content: row.rewritten_content,
      title: row.title,
      mood_score: row.mood_score,
      mood_label: row.mood_label,
      mood_emoji: row.mood_emoji,
      tags: row.tags || [],
      chapter_id: row.chapter_id,
      auri_insight: row.auri_insight,
      favorite: row.favorite || false,
      created_at: row.created_at,
      updated_at: row.updated_at
    };
  }, [decryptField, isUnlocked]);

  const fetchEntries = useCallback(async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('entries')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      // Decrypt all entries
      const decryptedEntries = await Promise.all(
        (data || []).map(row => decryptEntry(row as EncryptedEntryRow))
      );
      
      setEntries(decryptedEntries);
    } catch (error) {
      console.error('Error fetching entries:', error);
    }
  }, [user, decryptEntry]);

  const fetchChapters = useCallback(async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('chapters')
        .select('*')
        .eq('user_id', user.id)
        .order('chapter_number', { ascending: true });

      if (error) throw error;
      setChapters(data || []);
    } catch (error) {
      console.error('Error fetching chapters:', error);
    }
  }, [user]);

  // Fetch entries when user is logged in AND:
  // - Vault is unlocked (can decrypt), OR
  // - Encryption is not set up (legacy mode, no decryption needed)
  // IMPORTANT: Clear cache when isUnlocked changes to ensure fresh decryption
  useEffect(() => {
    if (user && (isUnlocked || !isEncryptionSetup)) {
      // When vault unlocks, we need to re-fetch and decrypt entries
      // Clear cache if the unlock state changed
      const needsFreshFetch = isUnlocked && entriesCache.userId === user.id && !entriesCache.hasLoaded;
      
      // Only show loading spinner if we don't have cached data
      const hasCachedData = entriesCache.hasLoaded && entriesCache.userId === user.id && !needsFreshFetch;
      if (!hasCachedData) {
        setLoading(true);
      }
      
      Promise.all([fetchEntries(), fetchChapters()]).finally(() => {
        setLoading(false);
        entriesCache.hasLoaded = true;
        entriesCache.userId = user.id;
      });
    } else if (user && isEncryptionSetup && !isUnlocked) {
      // Vault is locked - clear entries to prevent showing stale encrypted placeholders
      setEntries([]);
      setLoading(false);
    }
  }, [user, isUnlocked, isEncryptionSetup, fetchEntries, fetchChapters]);

  const createEntry = async (rawContent: string): Promise<Entry | null> => {
    if (!user) {
      toast({ title: 'Error', description: 'You must be logged in to create entries.', variant: 'destructive' });
      return null;
    }

    // PRD (E2EE): If encryption did not happen yet, the database must not be touched.
    // We require encryption to be set up AND the vault unlocked for ALL entry saves.
    if (!isEncryptionSetup) {
      toast({
        title: 'Encryption required',
        description: 'Please complete encryption setup before saving entries.',
        variant: 'destructive',
      });
      return null;
    }

    if (!isUnlocked || !encrypt) {
      toast({
        title: 'Vault locked',
        description: 'Unlock your vault to rewrite and save entries.',
        variant: 'destructive',
      });
      return null;
    }

    setProcessing(true);

    try {
      // 1) Browser -> backend function (plaintext in-memory only)
      const userName = profile?.full_name || user.user_metadata?.full_name || user.email?.split('@')[0] || 'User';

      const { data: aiResult, error: aiError } = await supabase.functions.invoke('process-entry', {
        body: {
          raw_content: rawContent,
          user_name: userName,
          auri_persona: profile?.auri_persona || 'therapist',
          writing_style: profile?.writing_style || 'natural',
          writing_complexity: profile?.writing_complexity ?? 1,
          writing_readability: profile?.writing_readability ?? 1,
        },
      });

      if (aiError) {
        console.error('AI processing error:', aiError);
        throw new Error('Failed to process entry with AI');
      }

      // 2) Encrypt ALL sensitive fields in the browser (before any DB writes)
      const [encryptedTitle, encryptedRawContent, encryptedRewrittenContent, encryptedAuriInsight] = await Promise.all([
        encrypt(aiResult?.title || ''),
        encrypt(rawContent),
        aiResult?.rewritten_content ? encrypt(aiResult.rewritten_content) : Promise.resolve(null),
        aiResult?.auri_insight ? encrypt(aiResult.auri_insight) : Promise.resolve(null),
      ]);

      if (!encryptedTitle || !encryptedRawContent) {
        throw new Error('Encryption failed');
      }

      // 3) Now that encryption is done, we can touch the database for metadata
      const { data: chapterId, error: chapterError } = await supabase.rpc('get_or_create_current_chapter', {
        p_user_id: user.id,
      });

      if (chapterError) {
        console.error('Chapter error:', chapterError);
      }

      const entryData: Record<string, unknown> = {
        user_id: user.id,
        mood_score: aiResult?.mood_score,
        mood_label: aiResult?.mood_label,
        mood_emoji: aiResult?.mood_emoji,
        tags: aiResult?.tags || [],
        chapter_id: chapterId || null,

        // Never store plaintext journal text in the DB.
        raw_content: '[encrypted]',
        rewritten_content: encryptedRewrittenContent ? '[encrypted]' : null,
        title: '[encrypted]',
        auri_insight: encryptedAuriInsight ? '[encrypted]' : null,

        // JSON with embedded IV in encrypted fields
        title_encrypted: encryptedTitle,
        raw_content_encrypted: encryptedRawContent,
        rewritten_content_encrypted: encryptedRewrittenContent,
        auri_insight_encrypted: encryptedAuriInsight,

        // Legacy column not used in new format
        encryption_iv: null,
      };

      // 4) Insert ciphertext only (+ allowed metadata)
      const { data: newEntryRow, error: insertError } = await supabase
        .from('entries')
        .insert(entryData as typeof entryData & { user_id: string; raw_content: string })
        .select()
        .single();

      if (insertError) throw insertError;

      const newEntry = await decryptEntry(newEntryRow as EncryptedEntryRow);

      setEntries((prev) => [newEntry, ...prev]);
      await fetchChapters();

      // Check if we need to generate chapter summary (when chapter reaches 10 entries)
      if (chapterId) {
        const { data: chapter } = await supabase
          .from('chapters')
          .select('entry_count, chapter_number')
          .eq('id', chapterId)
          .single();

        if (chapter && chapter.entry_count === 10) {
          generateChapterSummary(chapterId, chapter.chapter_number);
        }
      }

      toast({ title: 'Entry saved', description: 'Your thoughts have been transformed.' });
      return newEntry;
    } catch (error: unknown) {
      console.error('Error creating entry:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to save entry. Please try again.';
      toast({ title: 'Error', description: errorMessage, variant: 'destructive' });
      return null;
    } finally {
      setProcessing(false);
    }
  };

  const generateChapterSummary = async (chapterId: string, chapterNumber: number) => {
    try {
      // IMPORTANT: entries table only stores ciphertext placeholders.
      // Use decrypted entries from client memory when sending data to the backend function.
      const chapterEntries = entries
        .filter((e) => e.chapter_id === chapterId)
        .slice(0, 10)
        .map((e) => ({
          title: e.title || 'Untitled Entry',
          mood_label: e.mood_label,
          tags: e.tags,
        }));

      if (chapterEntries.length === 0) return;

      const { data: summaryResult } = await supabase.functions.invoke('generate-chapter-summary', {
        body: { entries: chapterEntries, chapter_number: chapterNumber },
      });

      if (summaryResult) {
        await supabase
          .from('chapters')
          .update({
            chapter_name: summaryResult.chapter_name,
            summary: summaryResult.summary,
          })
          .eq('id', chapterId);

        await fetchChapters();

        toast({
          title: 'Chapter Complete!',
          description: `"${summaryResult.chapter_name}" has been added to your legacy.`,
        });
      }
    } catch (error) {
      console.error('Error generating chapter summary:', error);
    }
  };

  const toggleFavorite = async (entryId: string) => {
    const entry = entries.find(e => e.id === entryId);
    if (!entry) return;

    try {
      const { error } = await supabase
        .from('entries')
        .update({ favorite: !entry.favorite })
        .eq('id', entryId);

      if (error) throw error;

      setEntries(prev => prev.map(e => 
        e.id === entryId ? { ...e, favorite: !e.favorite } : e
      ));
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  const deleteEntry = async (entryId: string) => {
    try {
      const { error } = await supabase
        .from('entries')
        .delete()
        .eq('id', entryId);

      if (error) throw error;

      setEntries(prev => prev.filter(e => e.id !== entryId));
      toast({ title: 'Entry deleted' });
    } catch (error) {
      console.error('Error deleting entry:', error);
      toast({ title: 'Error', description: 'Failed to delete entry.', variant: 'destructive' });
    }
  };

  const getEntryById = useCallback((id: string) => {
    return entries.find(e => e.id === id) || null;
  }, [entries]);

  const getChapterById = useCallback((id: string) => {
    return chapters.find(c => c.id === id) || null;
  }, [chapters]);

  // Calculate book progress (365 entries = 1 book)
  const totalEntries = entries.length;
  const bookProgress = Math.min((totalEntries / 365) * 100, 100);
  const completedChapters = chapters.filter(c => c.is_complete).length;
  const canClaimBook = completedChapters >= 10;

  // Calculate streak - count unique days with entries (max 1 point per day)
  const calculateStreak = useCallback(() => {
    if (entries.length === 0) return 0;

    const uniqueDates = new Set(
      entries.map(entry => {
        const date = new Date(entry.created_at);
        return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
      })
    );

    const sortedDates = Array.from(uniqueDates)
      .map(dateStr => {
        const [year, month, day] = dateStr.split('-').map(Number);
        return new Date(year, month, day);
      })
      .sort((a, b) => b.getTime() - a.getTime());

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    let streak = 0;
    let currentDate = new Date(today);

    for (const entryDate of sortedDates) {
      entryDate.setHours(0, 0, 0, 0);
      
      if (entryDate.getTime() === currentDate.getTime()) {
        streak++;
        currentDate.setDate(currentDate.getDate() - 1);
      } else if (entryDate.getTime() < currentDate.getTime()) {
        if (streak === 0 && currentDate.getTime() === today.getTime()) {
          const yesterday = new Date(today);
          yesterday.setDate(yesterday.getDate() - 1);
          if (entryDate.getTime() === yesterday.getTime()) {
            streak++;
            currentDate = new Date(yesterday);
            currentDate.setDate(currentDate.getDate() - 1);
          } else {
            break;
          }
        } else {
          break;
        }
      }
    }

    return streak;
  }, [entries]);

  const currentStreak = calculateStreak();

  return {
    entries,
    chapters,
    loading,
    processing,
    createEntry,
    toggleFavorite,
    deleteEntry,
    getEntryById,
    getChapterById,
    fetchEntries,
    totalEntries,
    bookProgress,
    completedChapters,
    canClaimBook,
    currentStreak,
  };
}
