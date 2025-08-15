/*
  # Update safely_delete_post Function

  1. Changes
    - Drop existing function
    - Recreate with stable search path
    - Add proper error handling
  
  2. Security
    - Set stable search path
    - Add SECURITY DEFINER
    - Maintain existing security checks
*/

-- Drop existing function
DROP FUNCTION IF EXISTS public.safely_delete_post(uuid);

-- Recreate function with stable search path
CREATE OR REPLACE FUNCTION public.safely_delete_post(post_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    post_owner_id uuid;
BEGIN
    -- Get post owner
    SELECT user_id INTO post_owner_id
    FROM public.posts
    WHERE id = post_id;
    
    -- Check if post exists
    IF post_owner_id IS NULL THEN
        RAISE EXCEPTION 'Post not found';
    END IF;
    
    -- Check if user owns the post
    IF post_owner_id != auth.uid() THEN
        RAISE EXCEPTION 'Not authorized to delete this post';
    END IF;
    
    -- Delete post and all related data
    DELETE FROM public.posts WHERE id = post_id;
    
    RETURN true;
END;
$$;

-- Add comment explaining the function
COMMENT ON FUNCTION public.safely_delete_post(uuid) IS 
  'Safely deletes a post after verifying ownership and existence';