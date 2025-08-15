/*
  # Remove Redundant Bookmark Constraint

  1. Changes
    - Drop the redundant unique constraint
    - Keep the primary constraint and index
  
  2. Security
    - Maintain data integrity with remaining constraint
*/

-- Drop the redundant constraint first
ALTER TABLE public.bookmarks
DROP CONSTRAINT IF EXISTS unique_bookmark;

-- Add comment explaining the remaining constraint
COMMENT ON CONSTRAINT bookmarks_user_id_post_id_key ON public.bookmarks IS 
  'Enforces unique bookmark constraint per user and post';