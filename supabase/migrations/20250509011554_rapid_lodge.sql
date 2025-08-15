/*
  # Add Storage Validation Function

  1. Changes
    - Add function to validate file uploads
    - Add file size and type constraints
    - Add proper error handling
  
  2. Security
    - Validate file types
    - Check file sizes
    - Ensure secure uploads
*/

-- Create function to validate file uploads
CREATE OR REPLACE FUNCTION storage.validate_file_upload()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = storage
AS $$
DECLARE
  max_file_size bigint = 100 * 1024 * 1024; -- 100MB
  allowed_types text[] = ARRAY[
    'image/jpeg',
    'image/png',
    'image/gif',
    'video/mp4',
    'video/webm',
    'audio/mpeg',
    'audio/wav'
  ];
BEGIN
  -- Check file size
  IF NEW.size > max_file_size THEN
    RAISE EXCEPTION 'File size exceeds maximum allowed size of 100MB';
  END IF;

  -- Check file type
  IF NEW.metadata->>'mimetype' IS NULL OR 
     NOT (NEW.metadata->>'mimetype' = ANY(allowed_types)) THEN
    RAISE EXCEPTION 'Invalid file type. Allowed types: JPEG, PNG, GIF, MP4, WebM, MP3, WAV';
  END IF;

  RETURN NEW;
END;
$$;