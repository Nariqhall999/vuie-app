-- Drop existing policies
DROP POLICY IF EXISTS "Users can view their own bookmarks" ON public.bookmarks;
DROP POLICY IF EXISTS "Users can create bookmarks" ON public.bookmarks;
DROP POLICY IF EXISTS "Users can delete their own bookmarks" ON public.bookmarks;

-- Create optimized policy for viewing bookmarks
CREATE POLICY "Users can view their own bookmarks"
  ON public.bookmarks
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1
      FROM (SELECT auth.uid() AS uid) u
      WHERE u.uid = user_id
    )
  );

-- Create optimized policy for creating bookmarks
CREATE POLICY "Users can create bookmarks"
  ON public.bookmarks
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM (SELECT auth.uid() AS uid) u
      WHERE u.uid IS NOT NULL AND u.uid = user_id
    )
  );

-- Create optimized policy for deleting bookmarks
CREATE POLICY "Users can delete their own bookmarks"
  ON public.bookmarks
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1
      FROM (SELECT auth.uid() AS uid) u
      WHERE u.uid = user_id
    )
  );

-- Add performance index
CREATE INDEX IF NOT EXISTS idx_bookmarks_user_id 
  ON public.bookmarks(user_id);

-- Add comments explaining the optimization
COMMENT ON TABLE public.bookmarks IS 
  'Stores user bookmarks with optimized RLS policies to ensure users can only access their own bookmarks';

COMMENT ON POLICY "Users can view their own bookmarks" ON public.bookmarks IS
  'Allows users to view their own bookmarks with optimized auth.uid() evaluation';

COMMENT ON POLICY "Users can create bookmarks" ON public.bookmarks IS
  'Allows users to create bookmarks with optimized auth.uid() evaluation';

COMMENT ON POLICY "Users can delete their own bookmarks" ON public.bookmarks IS
  'Allows users to delete their own bookmarks with optimized auth.uid() evaluation';