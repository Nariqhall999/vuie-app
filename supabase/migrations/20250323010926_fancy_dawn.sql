/*
  # Add Banner URL and Profile Storage

  1. Changes
    - Add banner_url column to profiles table
    - Create profiles storage bucket
    - Add storage policies for profile images
  
  2. Security
    - Enable RLS on storage bucket
    - Add policies for authenticated users
    - Drop existing policies if they exist to avoid conflicts
*/

-- Add banner_url column to profiles
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS banner_url text;

-- Create profiles storage bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('profiles', 'profiles', true)
ON CONFLICT (id) DO NOTHING;

-- Drop existing policies if they exist
DO $$ 
BEGIN
    DROP POLICY IF EXISTS "Public Access" ON storage.objects;
    DROP POLICY IF EXISTS "Authenticated users can upload profile images" ON storage.objects;
    DROP POLICY IF EXISTS "Users can update their own profile images" ON storage.objects;
    DROP POLICY IF EXISTS "Users can delete their own profile images" ON storage.objects;
EXCEPTION
    WHEN undefined_object THEN
        NULL;
END $$;

-- Set up storage policies for profiles bucket
CREATE POLICY "profiles_public_select"
  ON storage.objects
  FOR SELECT
  USING (bucket_id = 'profiles');

CREATE POLICY "profiles_auth_insert"
  ON storage.objects
  FOR INSERT
  WITH CHECK (
    bucket_id = 'profiles' AND
    auth.role() = 'authenticated' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "profiles_auth_update"
  ON storage.objects
  FOR UPDATE
  USING (
    bucket_id = 'profiles' AND
    auth.role() = 'authenticated' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "profiles_auth_delete"
  ON storage.objects
  FOR DELETE
  USING (
    bucket_id = 'profiles' AND
    auth.role() = 'authenticated' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );