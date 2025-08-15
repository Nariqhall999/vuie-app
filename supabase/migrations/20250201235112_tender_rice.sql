-- Drop the existing insert policy
DROP POLICY IF EXISTS "Users can create posts" ON public.posts;

-- Create new secure insert policy
CREATE POLICY "Users can create posts"
  ON public.posts
  FOR INSERT
  WITH CHECK (
    auth.uid() = user_id
  );