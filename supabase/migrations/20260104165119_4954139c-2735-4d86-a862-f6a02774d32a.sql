-- Add E2EE columns to profiles table
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS encrypted_master_key TEXT,
ADD COLUMN IF NOT EXISTS encryption_salt TEXT,
ADD COLUMN IF NOT EXISTS encryption_key_check TEXT;

-- Add encryption columns to entries table
-- We keep mood_score, mood_label, mood_emoji, tags unencrypted for queries/filters
ALTER TABLE public.entries
ADD COLUMN IF NOT EXISTS title_encrypted TEXT,
ADD COLUMN IF NOT EXISTS raw_content_encrypted TEXT,
ADD COLUMN IF NOT EXISTS rewritten_content_encrypted TEXT,
ADD COLUMN IF NOT EXISTS auri_insight_encrypted TEXT,
ADD COLUMN IF NOT EXISTS encryption_iv TEXT;

-- Add comment explaining the encryption strategy
COMMENT ON COLUMN public.entries.encryption_iv IS 'AES-GCM initialization vector for this entry - unique per row';
COMMENT ON COLUMN public.profiles.encrypted_master_key IS 'Master key wrapped/encrypted with user PIN using PBKDF2+AES';
COMMENT ON COLUMN public.profiles.encryption_salt IS 'Salt used for PBKDF2 key derivation';
COMMENT ON COLUMN public.profiles.encryption_key_check IS 'Hash to verify correct PIN entry';