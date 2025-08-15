/*
  # Enable Row Level Security

  1. Changes
    - Enable RLS on all tables that need it
    - Ensure all tables have proper security
  
  2. Security
    - Enable RLS explicitly
    - Verify policies exist
*/

-- Enable RLS on all tables
ALTER TABLE IF EXISTS public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.follows ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.servers ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.server_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.server_invites ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.tracks ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.playlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.playlist_tracks ENABLE ROW LEVEL SECURITY;

-- Enable RLS on audit log table
ALTER TABLE IF EXISTS public.profile_audit_log ENABLE ROW LEVEL SECURITY;

-- Add policy for audit log access (only viewable by profile owner and admins)
DROP POLICY IF EXISTS "Profile owners can view their audit logs" ON public.profile_audit_log;
CREATE POLICY "Profile owners can view their audit logs"
  ON public.profile_audit_log
  FOR SELECT
  USING (
    auth.uid() = profile_id OR
    auth.uid() IN (
      SELECT id FROM auth.users
      WHERE raw_user_meta_data->>'role' = 'admin'
    )
  );

-- Verify all storage buckets have RLS enabled
DO $$
BEGIN
  -- Enable RLS on storage.objects if not already enabled
  ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;
  
  -- Ensure storage buckets exist and are properly configured
  INSERT INTO storage.buckets (id, name, public)
  VALUES 
    ('profiles', 'profiles', true),
    ('posts', 'posts', true)
  ON CONFLICT (id) DO NOTHING;
END $$;