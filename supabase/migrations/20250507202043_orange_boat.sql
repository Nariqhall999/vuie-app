-- Drop dependent constraints first
ALTER TABLE public.posts DROP CONSTRAINT IF EXISTS valid_video_url;
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS valid_avatar_url;

-- Drop existing function
DROP FUNCTION IF EXISTS public.is_valid_url(text);

-- Recreate function with stable search path
CREATE OR REPLACE FUNCTION public.is_valid_url(url text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    RETURN url ~* '^https?://[^\s/$.?#].[^\s]*$';
END;
$$;

-- Recreate the constraints
ALTER TABLE public.posts
ADD CONSTRAINT valid_video_url
CHECK (is_valid_url(video_url));

ALTER TABLE public.profiles
ADD CONSTRAINT valid_avatar_url
CHECK (avatar_url IS NULL OR is_valid_url(avatar_url));

-- Add comment explaining the function
COMMENT ON FUNCTION public.is_valid_url(text) IS 
  'Validates if a given string is a valid HTTP/HTTPS URL';