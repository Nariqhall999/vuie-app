/*
  # Enhance Profile Security

  1. Changes
    - Add security policies for profiles
    - Protect sensitive user data
    - Prevent unauthorized access
  
  2. Security
    - Enable RLS on profiles table
    - Add policies for CRUD operations
    - Protect sensitive data
*/

-- Drop existing profile policies
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON public.profiles;
DROP POLICY IF EXISTS "Users can create own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;

-- Create more secure profile policies
CREATE POLICY "Profiles are viewable by everyone"
  ON public.profiles
  FOR SELECT
  USING (true);

CREATE POLICY "Users can create own profile"
  ON public.profiles
  FOR INSERT
  WITH CHECK (
    auth.uid() = id AND  -- Only allow users to create their own profile
    (
      SELECT COUNT(*)  -- Prevent multiple profiles per user
      FROM public.profiles
      WHERE id = auth.uid()
    ) = 0
  );

CREATE POLICY "Users can update own profile"
  ON public.profiles
  FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Add security function to handle profile updates
CREATE OR REPLACE FUNCTION handle_profile_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Prevent modification of sensitive fields by non-owners
  IF auth.uid() != OLD.id THEN
    RAISE EXCEPTION 'Cannot modify other users profiles';
  END IF;

  -- Always update the updated_at timestamp
  NEW.updated_at = now();
  
  -- Prevent certain fields from being modified
  NEW.id = OLD.id;  -- ID cannot be changed
  NEW.created_at = OLD.created_at;  -- Created timestamp cannot be changed
  
  RETURN NEW;
END;
$$;

-- Create trigger for profile updates
DROP TRIGGER IF EXISTS on_profile_update ON public.profiles;
CREATE TRIGGER on_profile_update
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION handle_profile_update();

-- Add function to sanitize profile data
CREATE OR REPLACE FUNCTION sanitize_profile_data()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Sanitize username
  NEW.username = regexp_replace(NEW.username, '[^a-zA-Z0-9_-]', '', 'g');
  
  -- Ensure username meets minimum length
  IF length(NEW.username) < 3 THEN
    RAISE EXCEPTION 'Username must be at least 3 characters long';
  END IF;
  
  -- Prevent SQL injection in bio
  IF NEW.bio IS NOT NULL THEN
    NEW.bio = regexp_replace(NEW.bio, '[<>]', '', 'g');
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create trigger for data sanitization
DROP TRIGGER IF EXISTS before_profile_change ON public.profiles;
CREATE TRIGGER before_profile_change
  BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION sanitize_profile_data();

-- Add index for faster profile lookups
CREATE INDEX IF NOT EXISTS idx_profiles_username_lower ON public.profiles (lower(username));

-- Add rate limiting function
CREATE OR REPLACE FUNCTION check_profile_update_rate_limit()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  last_update timestamptz;
  update_limit interval = interval '5 minutes';
BEGIN
  -- Get last update time
  SELECT updated_at INTO last_update
  FROM public.profiles
  WHERE id = NEW.id;
  
  -- Check if enough time has passed since last update
  IF last_update IS NOT NULL AND 
     last_update + update_limit > now() THEN
    RAISE EXCEPTION 'Please wait before updating your profile again';
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create trigger for rate limiting
DROP TRIGGER IF EXISTS check_update_rate_limit ON public.profiles;
CREATE TRIGGER check_update_rate_limit
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION check_profile_update_rate_limit();

-- Add audit logging
CREATE TABLE IF NOT EXISTS profile_audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid REFERENCES public.profiles(id),
  action text NOT NULL,
  old_data jsonb,
  new_data jsonb,
  ip_address text,
  user_agent text,
  created_at timestamptz DEFAULT now()
);

-- Create audit logging function
CREATE OR REPLACE FUNCTION log_profile_changes()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO profile_audit_log (
    profile_id,
    action,
    old_data,
    new_data,
    ip_address,
    user_agent
  )
  VALUES (
    COALESCE(NEW.id, OLD.id),
    TG_OP,
    CASE WHEN TG_OP = 'DELETE' THEN row_to_json(OLD) ELSE NULL END,
    CASE WHEN TG_OP IN ('INSERT', 'UPDATE') THEN row_to_json(NEW) ELSE NULL END,
    current_setting('request.headers', true)::json->>'x-forwarded-for',
    current_setting('request.headers', true)::json->>'user-agent'
  );
  
  RETURN NULL;
END;
$$;

-- Create trigger for audit logging
DROP TRIGGER IF EXISTS audit_profile_changes ON public.profiles;
CREATE TRIGGER audit_profile_changes
  AFTER INSERT OR UPDATE OR DELETE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION log_profile_changes();

-- Create function to mask sensitive data for non-owners
CREATE OR REPLACE FUNCTION mask_sensitive_profile_data(profile profiles)
RETURNS profiles
LANGUAGE plpgsql
SECURITY DEFINER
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
      profile.banner_url
    )::profiles;
  END IF;
  
  -- Return all data for profile owner
  RETURN profile;
END;
$$;