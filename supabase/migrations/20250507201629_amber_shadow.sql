-- Drop the redundant constraint first
ALTER TABLE public.likes
DROP CONSTRAINT IF EXISTS unique_like;

-- Add comment explaining the remaining constraint
COMMENT ON CONSTRAINT likes_user_id_post_id_key ON public.likes IS 
  'Enforces unique like constraint per user and post';