/*
  # Add Index for Bookmarks Post ID Foreign Key

  1. Changes
    - Add index to improve foreign key lookup performance
    - Add descriptive comment
  
  2. Performance
    - Optimize joins with posts table
    - Improve foreign key constraint checks
*/

-- Create index for post_id foreign key
CREATE INDEX IF NOT EXISTS bookmarks_post_id_idx ON public.bookmarks(post_id);

-- Add comment explaining the index
COMMENT ON INDEX public.bookmarks_post_id_idx IS
  'Index for efficient foreign key lookups and joins with posts table';