/*
  # Add Onboarding Fields to Profiles

  1. Changes
    - Add onboarding_completed flag
    - Add interests array
    - Add content preferences JSONB
    - Fix constraint violation by setting defaults first
  
  2. Security
    - Maintain existing RLS policies
    - Allow users to update their own preferences
*/

-- Add new columns to profiles table
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS onboarding_completed boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS interests text[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS content_preferences jsonb DEFAULT '{"type": "videos", "frequency": "viewer"}'::jsonb;

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_profiles_interests ON public.profiles USING GIN (interests);

-- Update existing profiles to have onboarding_completed = true
-- and set default content preferences
UPDATE public.profiles
SET 
  onboarding_completed = true,
  content_preferences = '{"type": "videos", "frequency": "viewer"}'::jsonb
WHERE created_at < NOW() - INTERVAL '1 hour';

-- Now that all rows have valid content_preferences, add the constraint
ALTER TABLE public.profiles
ADD CONSTRAINT valid_content_preferences
CHECK (
  (content_preferences IS NULL) OR (
    content_preferences ? 'type' AND
    content_preferences->>'type' IN ('videos', 'music', 'both') AND
    content_preferences ? 'frequency' AND
    content_preferences->>'frequency' IN ('viewer', 'creator', 'both')
  )
);

-- Add comment explaining the content_preferences structure
COMMENT ON COLUMN public.profiles.content_preferences IS 
  'User content preferences with type (videos/music/both) and frequency (viewer/creator/both)';