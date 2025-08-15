/*
  # Configure Storage Buckets and Policies

  1. Changes
    - Create storage buckets if they don't exist
    - Drop existing policies to avoid conflicts
    - Create new policies for each bucket
  
  2. Security
    - Enable RLS on storage
    - Add proper bucket policies
    - Ensure secure file access
*/

-- Create storage buckets
INSERT INTO storage.buckets (id, name, public)
VALUES 
  ('posts', 'posts', true),
  ('profiles', 'profiles', true),
  ('tracks', 'tracks', true)
ON CONFLICT (id) DO NOTHING;

-- Enable RLS on storage.objects
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Drop ALL existing policies first
DO $$ 
BEGIN
  -- Drop posts policies
  DROP POLICY IF EXISTS "Users can upload posts" ON storage.objects;
  DROP POLICY IF EXISTS "Anyone can view posts" ON storage.objects;
  DROP POLICY IF EXISTS "Users can delete own posts" ON storage.objects;
  
  -- Drop profiles policies
  DROP POLICY IF EXISTS "Users can upload profile images" ON storage.objects;
  DROP POLICY IF EXISTS "Anyone can view profile images" ON storage.objects;
  DROP POLICY IF EXISTS "Users can update own profile images" ON storage.objects;
  
  -- Drop tracks policies
  DROP POLICY IF EXISTS "Users can upload tracks" ON storage.objects;
  DROP POLICY IF EXISTS "Anyone can play tracks" ON storage.objects;
  DROP POLICY IF EXISTS "Users can delete own tracks" ON storage.objects;
END $$;

-- Create policies for posts bucket
CREATE POLICY "Users can upload posts"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'posts' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Anyone can view posts"
  ON storage.objects
  FOR SELECT
  TO public
  USING (bucket_id = 'posts');

CREATE POLICY "Users can delete own posts"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'posts' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

-- Create policies for profiles bucket
CREATE POLICY "Users can upload profile images"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'profiles' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Anyone can view profile images"
  ON storage.objects
  FOR SELECT
  TO public
  USING (bucket_id = 'profiles');

CREATE POLICY "Users can update own profile images"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'profiles' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

-- Create policies for tracks bucket
CREATE POLICY "Users can upload tracks"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'tracks' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Anyone can play tracks"
  ON storage.objects
  FOR SELECT
  TO public
  USING (bucket_id = 'tracks');

CREATE POLICY "Users can delete own tracks"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'tracks' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );