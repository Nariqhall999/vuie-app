-- Drop the redundant constraint first
ALTER TABLE public.follows
DROP CONSTRAINT IF EXISTS unique_follow;

-- Add comment explaining the remaining constraint
COMMENT ON CONSTRAINT follows_follower_id_following_id_key ON public.follows IS 
  'Enforces unique follow relationship between users';