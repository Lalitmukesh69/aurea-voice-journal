-- Add onboarding fields to profiles table
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS onboarding_completed boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS encryption_pin text,
ADD COLUMN IF NOT EXISTS auri_persona text DEFAULT 'therapist',
ADD COLUMN IF NOT EXISTS writing_style text DEFAULT 'natural',
ADD COLUMN IF NOT EXISTS writing_complexity integer DEFAULT 1,
ADD COLUMN IF NOT EXISTS writing_readability integer DEFAULT 1,
ADD COLUMN IF NOT EXISTS shipping_address_line1 text,
ADD COLUMN IF NOT EXISTS shipping_city text,
ADD COLUMN IF NOT EXISTS shipping_zip text,
ADD COLUMN IF NOT EXISTS shipping_country text,
ADD COLUMN IF NOT EXISTS intentions text[];