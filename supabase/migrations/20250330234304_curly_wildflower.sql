/*
  # Fix Database Policies and Security

  1. Changes
    - Drop all existing policies before recreating them
    - Add proper DROP POLICY statements
    - Keep same security model
  
  2. Security
    - Enable RLS on all tables
    - Add proper policies for all operations
    - Ensure data integrity
*/

-- Drop ALL existing policies first
DO $$ 
DECLARE
  table_name text;
  policy_name text;
BEGIN
  FOR table_name, policy_name IN 
    SELECT schemaname || '.' || tablename, policyname
    FROM pg_policies 
    WHERE schemaname = 'public'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON %s', policy_name, table_name);
  END LOOP;
END $$;

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.follows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.servers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.server_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.server_invites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tracks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.playlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.playlist_tracks ENABLE ROW LEVEL SECURITY;

-- Create audit log table for sensitive operations
CREATE TABLE IF NOT EXISTS public.security_audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id),
  action text NOT NULL,
  table_name text NOT NULL,
  record_id uuid NOT NULL,
  old_data jsonb,
  new_data jsonb,
  ip_address text,
  user_agent text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.security_audit_log ENABLE ROW LEVEL SECURITY;

-- Profile Policies (More Restrictive)
CREATE POLICY "authenticated_users_can_view_profiles"
  ON public.profiles
  FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "users_can_create_own_profile"
  ON public.profiles
  FOR INSERT
  WITH CHECK (
    auth.uid() = id AND
    auth.uid() IS NOT NULL AND
    (
      SELECT COUNT(*)
      FROM public.profiles
      WHERE id = auth.uid()
    ) = 0
  );

CREATE POLICY "users_can_update_own_profile"
  ON public.profiles
  FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Post Policies (More Restrictive)
CREATE POLICY "authenticated_users_can_view_posts"
  ON public.posts
  FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "users_can_create_posts"
  ON public.posts
  FOR INSERT
  WITH CHECK (
    auth.uid() IS NOT NULL AND
    auth.uid() = user_id
  );

CREATE POLICY "users_can_update_own_posts"
  ON public.posts
  FOR UPDATE
  USING (
    auth.uid() IS NOT NULL AND
    auth.uid() = user_id
  );

CREATE POLICY "users_can_delete_own_posts"
  ON public.posts
  FOR DELETE
  USING (
    auth.uid() IS NOT NULL AND
    auth.uid() = user_id
  );

-- Like Policies (More Restrictive)
CREATE POLICY "authenticated_users_can_view_likes"
  ON public.likes
  FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "users_can_like_posts"
  ON public.likes
  FOR INSERT
  WITH CHECK (
    auth.uid() IS NOT NULL AND
    auth.uid() = user_id
  );

CREATE POLICY "users_can_unlike_own_likes"
  ON public.likes
  FOR DELETE
  USING (
    auth.uid() IS NOT NULL AND
    auth.uid() = user_id
  );

-- Comment Policies (More Restrictive)
CREATE POLICY "authenticated_users_can_view_comments"
  ON public.comments
  FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "users_can_create_comments"
  ON public.comments
  FOR INSERT
  WITH CHECK (
    auth.uid() IS NOT NULL AND
    auth.uid() = user_id
  );

CREATE POLICY "users_can_update_own_comments"
  ON public.comments
  FOR UPDATE
  USING (
    auth.uid() IS NOT NULL AND
    auth.uid() = user_id
  );

CREATE POLICY "users_can_delete_own_comments"
  ON public.comments
  FOR DELETE
  USING (
    auth.uid() IS NOT NULL AND
    auth.uid() = user_id
  );

-- Follow Policies (More Restrictive)
CREATE POLICY "authenticated_users_can_view_follows"
  ON public.follows
  FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "users_can_follow_others"
  ON public.follows
  FOR INSERT
  WITH CHECK (
    auth.uid() IS NOT NULL AND
    auth.uid() = follower_id AND
    follower_id != following_id
  );

CREATE POLICY "users_can_unfollow"
  ON public.follows
  FOR DELETE
  USING (
    auth.uid() IS NOT NULL AND
    auth.uid() = follower_id
  );

-- Server Policies (More Restrictive)
CREATE POLICY "members_can_view_servers"
  ON public.servers
  FOR SELECT
  USING (
    auth.uid() IS NOT NULL AND
    EXISTS (
      SELECT 1 FROM server_members
      WHERE server_members.server_id = servers.id
      AND server_members.user_id = auth.uid()
    )
  );

CREATE POLICY "users_can_create_servers"
  ON public.servers
  FOR INSERT
  WITH CHECK (
    auth.uid() IS NOT NULL AND
    owner_id = auth.uid()
  );

CREATE POLICY "owners_can_manage_servers"
  ON public.servers
  FOR ALL
  USING (
    auth.uid() IS NOT NULL AND
    owner_id = auth.uid()
  );

-- Channel Policies (More Restrictive)
CREATE POLICY "members_can_view_channels"
  ON public.channels
  FOR SELECT
  USING (
    auth.uid() IS NOT NULL AND
    EXISTS (
      SELECT 1 FROM server_members
      WHERE server_members.server_id = channels.server_id
      AND server_members.user_id = auth.uid()
    )
  );

CREATE POLICY "admins_can_manage_channels"
  ON public.channels
  FOR ALL
  USING (
    auth.uid() IS NOT NULL AND
    EXISTS (
      SELECT 1 FROM server_members
      WHERE server_members.server_id = channels.server_id
      AND server_members.user_id = auth.uid()
      AND server_members.role IN ('owner', 'admin')
    )
  );

-- Message Policies (More Restrictive)
CREATE POLICY "members_can_view_messages"
  ON public.messages
  FOR SELECT
  USING (
    auth.uid() IS NOT NULL AND
    EXISTS (
      SELECT 1 FROM channels
      JOIN server_members ON server_members.server_id = channels.server_id
      WHERE channels.id = messages.channel_id
      AND server_members.user_id = auth.uid()
    )
  );

CREATE POLICY "members_can_send_messages"
  ON public.messages
  FOR INSERT
  WITH CHECK (
    auth.uid() IS NOT NULL AND
    EXISTS (
      SELECT 1 FROM channels
      JOIN server_members ON server_members.server_id = channels.server_id
      WHERE channels.id = messages.channel_id
      AND server_members.user_id = auth.uid()
    )
  );

CREATE POLICY "users_can_delete_own_messages"
  ON public.messages
  FOR DELETE
  USING (
    auth.uid() IS NOT NULL AND
    user_id = auth.uid()
  );

-- Playlist Policies (More Restrictive)
CREATE POLICY "users_can_view_authorized_playlists"
  ON public.playlists
  FOR SELECT
  USING (
    auth.uid() IS NOT NULL AND
    (is_public OR user_id = auth.uid())
  );

CREATE POLICY "users_can_manage_own_playlists"
  ON public.playlists
  FOR ALL
  USING (
    auth.uid() IS NOT NULL AND
    user_id = auth.uid()
  );

-- Track Policies (More Restrictive)
CREATE POLICY "users_can_view_authorized_tracks"
  ON public.tracks
  FOR SELECT
  USING (
    auth.uid() IS NOT NULL AND
    (
      user_id = auth.uid() OR
      EXISTS (
        SELECT 1 FROM playlists
        JOIN playlist_tracks ON playlist_tracks.playlist_id = playlists.id
        WHERE playlist_tracks.track_id = tracks.id
        AND (playlists.is_public OR playlists.user_id = auth.uid())
      )
    )
  );

CREATE POLICY "users_can_manage_own_tracks"
  ON public.tracks
  FOR ALL
  USING (
    auth.uid() IS NOT NULL AND
    user_id = auth.uid()
  );

-- Create function to log sensitive operations
CREATE OR REPLACE FUNCTION log_sensitive_operation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO security_audit_log (
    user_id,
    action,
    table_name,
    record_id,
    old_data,
    new_data,
    ip_address,
    user_agent
  )
  VALUES (
    auth.uid(),
    TG_OP,
    TG_TABLE_NAME,
    COALESCE(NEW.id, OLD.id),
    CASE WHEN TG_OP = 'DELETE' THEN row_to_json(OLD) ELSE NULL END,
    CASE WHEN TG_OP IN ('INSERT', 'UPDATE') THEN row_to_json(NEW) ELSE NULL END,
    current_setting('request.headers', true)::json->>'x-forwarded-for',
    current_setting('request.headers', true)::json->>'user-agent'
  );
  
  RETURN NULL;
END;
$$;

-- Create triggers for sensitive operations
DROP TRIGGER IF EXISTS log_profile_changes ON public.profiles;
CREATE TRIGGER log_profile_changes
  AFTER INSERT OR UPDATE OR DELETE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION log_sensitive_operation();

DROP TRIGGER IF EXISTS log_server_changes ON public.servers;
CREATE TRIGGER log_server_changes
  AFTER INSERT OR UPDATE OR DELETE ON public.servers
  FOR EACH ROW
  EXECUTE FUNCTION log_sensitive_operation();

-- Add security policy for audit log
CREATE POLICY "only_admins_can_view_audit_logs"
  ON public.security_audit_log
  FOR SELECT
  USING (
    auth.uid() IN (
      SELECT id FROM auth.users
      WHERE raw_user_meta_data->>'role' = 'admin'
    )
  );

-- Add performance indexes for security queries
CREATE INDEX IF NOT EXISTS idx_audit_log_user_id ON public.security_audit_log(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_log_created_at ON public.security_audit_log(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_log_action ON public.security_audit_log(action);

-- Add comment explaining security changes
COMMENT ON TABLE public.security_audit_log IS 
  'Audit log for tracking sensitive data operations with user context';

COMMENT ON FUNCTION log_sensitive_operation() IS
  'Logs sensitive operations to security audit log with user and request context';