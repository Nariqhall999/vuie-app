/*
  # Add Bookmark RLS Policies

  1. Changes
    - Add RLS policies for bookmarks table
    - Allow users to manage their own bookmarks
    - Ensure proper access control
  
  2. Security
    - Only allow users to see their own bookmarks
    - Prevent unauthorized access
    - Maintain data privacy
*/

-- Drop existing policies if any
DROP POLICY IF EXISTS "Users can view their own bookmarks" ON public.bookmarks;
DROP POLICY IF EXISTS "Users can create bookmarks" ON public.bookmarks;
DROP POLICY IF EXISTS "Users can delete their own bookmarks" ON public.bookmarks;

-- Create policy for viewing bookmarks
CREATE POLICY "Users can view their own bookmarks"
  ON public.bookmarks
  FOR SELECT
  USING (
    auth.uid() = user_id
  );

-- Create policy for creating bookmarks
CREATE POLICY "Users can create bookmarks"
  ON public.bookmarks
  FOR INSERT
  WITH CHECK (
    auth.uid() IS NOT NULL AND
    auth.uid() = user_id
  );

-- Create policy for deleting bookmarks
CREATE POLICY "Users can delete their own bookmarks"
  ON public.bookmarks
  FOR DELETE
  USING (
    auth.uid() = user_id
  );

-- Add performance index
CREATE INDEX IF NOT EXISTS idx_bookmarks_user_id 
  ON public.bookmarks(user_id);

-- Add comment explaining the policies
COMMENT ON TABLE public.bookmarks IS 
  'Stores user bookmarks with RLS policies to ensure users can only access their own bookmarks';