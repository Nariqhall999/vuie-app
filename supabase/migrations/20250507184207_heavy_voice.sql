-- Create posts storage bucket if it doesn't exist
INSERT INTO storage.buckets (id, name, public)
VALUES ('posts', 'posts', true)
ON CONFLICT (id) DO NOTHING;

-- Enable RLS on storage.objects
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Drop existing storage policies to avoid conflicts
DROP POLICY IF EXISTS "Authenticated users can upload files" ON storage.objects;
DROP POLICY IF EXISTS "Public Access" ON storage.objects;

-- Create policy for authenticated uploads to posts bucket
CREATE POLICY "Users can upload posts"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'posts' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Create policy for public access to posts
CREATE POLICY "Anyone can view posts"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'posts');

-- Create policy for users to delete their own posts
CREATE POLICY "Users can delete own posts"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'posts' AND
  (storage.foldername(name))[1] = auth.uid()::text
);