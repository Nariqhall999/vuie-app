-- Drop existing function
DROP FUNCTION IF EXISTS public.mask_sensitive_profile_data(profile profiles);

-- Recreate function with stable search path
CREATE OR REPLACE FUNCTION public.mask_sensitive_profile_data(profile profiles)
RETURNS profiles
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- If the viewer is not the profile owner, mask sensitive data
  IF auth.uid() != profile.id THEN
    -- Only return public fields
    RETURN (
      profile.id,
      profile.username,
      profile.avatar_url,
      profile.bio,
      profile.followers_count,
      profile.following_count,
      profile.likes_count,
      profile.created_at,
      profile.updated_at,
      profile.tracks_count,
      profile.playlists_count,
      profile.banner_url,
      profile.onboarding_completed,
      profile.interests,
      profile.content_preferences
    )::profiles;
  END IF;
  
  -- Return all data for profile owner
  RETURN profile;
END;
$$;

-- Add comment explaining the function
COMMENT ON FUNCTION public.mask_sensitive_profile_data(profiles) IS 
  'Masks sensitive profile data for non-owners while allowing full access to profile owners';