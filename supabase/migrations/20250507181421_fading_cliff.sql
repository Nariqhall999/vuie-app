/*
  # Add Storage Buckets for File Uploads

  1. Changes
    - Create storage buckets for server icons
    - Add storage policies for authenticated uploads
    - Enable public read access
  
  2. Security
    - Enable RLS on storage
    - Add proper upload policies
*/

-- Create storage bucket for server icons
INSERT INTO storage.buckets (id, name, public)
VALUES ('server-icons', 'server-icons', true)
ON CONFLICT (id) DO NOTHING;

-- Enable RLS on storage.objects
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Create policy to allow authenticated uploads
CREATE POLICY "Authenticated users can upload server icons"
ON storage.objects FOR INSERT 
TO authenticated
WITH CHECK (
  bucket_id = 'server-icons' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow public read access
CREATE POLICY "Anyone can view server icons"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'server-icons');