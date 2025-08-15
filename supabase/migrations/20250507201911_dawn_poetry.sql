/*
  # Update handle_follow function with stable search path

  1. Changes
    - Drop existing trigger first
    - Drop existing function
    - Recreate function with stable search path
    - Recreate trigger
  
  2. Security
    - Add SECURITY DEFINER
    - Set stable search path
*/

-- Drop dependent trigger first
DROP TRIGGER IF EXISTS check_follow ON public.follows;

-- Drop existing function
DROP FUNCTION IF EXISTS public.handle_follow();

-- Recreate function with stable search path
CREATE OR REPLACE FUNCTION public.handle_follow()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    -- Prevent self-following
    IF NEW.follower_id = NEW.following_id THEN
        RAISE EXCEPTION 'Cannot follow yourself';
    END IF;
    
    -- Check if already following
    IF EXISTS (
        SELECT 1 FROM public.follows
        WHERE follower_id = NEW.follower_id
        AND following_id = NEW.following_id
    ) THEN
        RAISE EXCEPTION 'Already following this user';
    END IF;
    
    RETURN NEW;
END;
$$;

-- Recreate the trigger
CREATE TRIGGER check_follow
    BEFORE INSERT ON public.follows
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_follow();