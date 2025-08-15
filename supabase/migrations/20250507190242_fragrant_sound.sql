/*
  # Optimize RLS Policies Performance

  1. Changes
    - Optimize RLS policies to evaluate auth functions once per query
    - Replace direct auth.uid() calls with subqueries
    - Replace direct auth.role() calls with subqueries
    - Replace direct current_setting() calls with subqueries
  
  2. Security
    - Maintain same security model
    - Improve query performance
*/

-- Drop existing policies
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

-- Profile Policies
CREATE POLICY "authenticated_users_can_view_profiles"
  ON public.profiles
  FOR SELECT
  USING ((SELECT auth.uid()) IS NOT NULL);

CREATE POLICY "users_can_create_own_profile"
  ON public.profiles
  FOR INSERT
  WITH CHECK (
    (SELECT auth.uid()) = id AND
    (SELECT auth.uid()) IS NOT NULL AND
    (
      SELECT COUNT(*)
      FROM public.profiles
      WHERE id = (SELECT auth.uid())
    ) = 0
  );

CREATE POLICY "users_can_update_own_profile"
  ON public.profiles
  FOR UPDATE
  USING ((SELECT auth.uid()) = id)
  WITH CHECK ((SELECT auth.uid()) = id);

-- Post Policies
CREATE POLICY "authenticated_users_can_view_posts"
  ON public.posts
  FOR SELECT
  USING ((SELECT auth.uid()) IS NOT NULL);

CREATE POLICY "users_can_create_posts"
  ON public.posts
  FOR INSERT
  WITH CHECK (
    (SELECT auth.uid()) IS NOT NULL AND
    (SELECT auth.uid()) = user_id
  );

CREATE POLICY "users_can_update_own_posts"
  ON public.posts
  FOR UPDATE
  USING (
    (SELECT auth.uid()) IS NOT NULL AND
    (SELECT auth.uid()) = user_id
  );

CREATE POLICY "users_can_delete_own_posts"
  ON public.posts
  FOR DELETE
  USING (
    (SELECT auth.uid()) IS NOT NULL AND
    (SELECT auth.uid()) = user_id
  );

-- Like Policies
CREATE POLICY "authenticated_users_can_view_likes"
  ON public.likes
  FOR SELECT
  USING ((SELECT auth.uid()) IS NOT NULL);

CREATE POLICY "users_can_like_posts"
  ON public.likes
  FOR INSERT
  WITH CHECK (
    (SELECT auth.uid()) IS NOT NULL AND
    (SELECT auth.uid()) = user_id
  );

CREATE POLICY "users_can_unlike_own_likes"
  ON public.likes
  FOR DELETE
  USING (
    (SELECT auth.uid()) IS NOT NULL AND
    (SELECT auth.uid()) = user_id
  );

-- Comment Policies
CREATE POLICY "authenticated_users_can_view_comments"
  ON public.comments
  FOR SELECT
  USING ((SELECT auth.uid()) IS NOT NULL);

CREATE POLICY "users_can_create_comments"
  ON public.comments
  FOR INSERT
  WITH CHECK (
    (SELECT auth.uid()) IS NOT NULL AND
    (SELECT auth.uid()) = user_id
  );

CREATE POLICY "users_can_update_own_comments"
  ON public.comments
  FOR UPDATE
  USING (
    (SELECT auth.uid()) IS NOT NULL AND
    (SELECT auth.uid()) = user_id
  );

CREATE POLICY "users_can_delete_own_comments"
  ON public.comments
  FOR DELETE
  USING (
    (SELECT auth.uid()) IS NOT NULL AND
    (SELECT auth.uid()) = user_id
  );

-- Follow Policies
CREATE POLICY "authenticated_users_can_view_follows"
  ON public.follows
  FOR SELECT
  USING ((SELECT auth.uid()) IS NOT NULL);

CREATE POLICY "users_can_follow_others"
  ON public.follows
  FOR INSERT
  WITH CHECK (
    (SELECT auth.uid()) IS NOT NULL AND
    (SELECT auth.uid()) = follower_id AND
    follower_id != following_id
  );

CREATE POLICY "users_can_unfollow"
  ON public.follows
  FOR DELETE
  USING (
    (SELECT auth.uid()) IS NOT NULL AND
    (SELECT auth.uid()) = follower_id
  );

-- Server Policies
CREATE POLICY "members_can_view_servers"
  ON public.servers
  FOR SELECT
  USING (
    (SELECT auth.uid()) IS NOT NULL AND
    EXISTS (
      SELECT 1 FROM server_members
      WHERE server_members.server_id = servers.id
      AND server_members.user_id = (SELECT auth.uid())
    )
  );

CREATE POLICY "users_can_create_servers"
  ON public.servers
  FOR INSERT
  WITH CHECK (
    (SELECT auth.uid()) IS NOT NULL AND
    owner_id = (SELECT auth.uid())
  );

CREATE POLICY "owners_can_manage_servers"
  ON public.servers
  FOR ALL
  USING (
    (SELECT auth.uid()) IS NOT NULL AND
    owner_id = (SELECT auth.uid())
  );

-- Channel Policies
CREATE POLICY "members_can_view_channels"
  ON public.channels
  FOR SELECT
  USING (
    (SELECT auth.uid()) IS NOT NULL AND
    EXISTS (
      SELECT 1 FROM server_members
      WHERE server_members.server_id = channels.server_id
      AND server_members.user_id = (SELECT auth.uid())
    )
  );

CREATE POLICY "admins_can_manage_channels"
  ON public.channels
  FOR ALL
  USING (
    (SELECT auth.uid()) IS NOT NULL AND
    EXISTS (
      SELECT 1 FROM server_members
      WHERE server_members.server_id = channels.server_id
      AND server_members.user_id = (SELECT auth.uid())
      AND server_members.role IN ('owner', 'admin')
    )
  );

-- Message Policies
CREATE POLICY "members_can_view_messages"
  ON public.messages
  FOR SELECT
  USING (
    (SELECT auth.uid()) IS NOT NULL AND
    EXISTS (
      SELECT 1 FROM channels
      JOIN server_members ON server_members.server_id = channels.server_id
      WHERE channels.id = messages.channel_id
      AND server_members.user_id = (SELECT auth.uid())
    )
  );

CREATE POLICY "members_can_send_messages"
  ON public.messages
  FOR INSERT
  WITH CHECK (
    (SELECT auth.uid()) IS NOT NULL AND
    EXISTS (
      SELECT 1 FROM channels
      JOIN server_members ON server_members.server_id = channels.server_id
      WHERE channels.id = messages.channel_id
      AND server_members.user_id = (SELECT auth.uid())
    )
  );

CREATE POLICY "users_can_delete_own_messages"
  ON public.messages
  FOR DELETE
  USING (
    (SELECT auth.uid()) IS NOT NULL AND
    user_id = (SELECT auth.uid())
  );

-- Playlist Policies
CREATE POLICY "users_can_view_authorized_playlists"
  ON public.playlists
  FOR SELECT
  USING (
    (SELECT auth.uid()) IS NOT NULL AND
    (is_public OR user_id = (SELECT auth.uid()))
  );

CREATE POLICY "users_can_manage_own_playlists"
  ON public.playlists
  FOR ALL
  USING (
    (SELECT auth.uid()) IS NOT NULL AND
    user_id = (SELECT auth.uid())
  );

-- Track Policies
CREATE POLICY "users_can_view_authorized_tracks"
  ON public.tracks
  FOR SELECT
  USING (
    (SELECT auth.uid()) IS NOT NULL AND
    (
      user_id = (SELECT auth.uid()) OR
      EXISTS (
        SELECT 1 FROM playlists
        JOIN playlist_tracks ON playlist_tracks.playlist_id = playlists.id
        WHERE playlist_tracks.track_id = tracks.id
        AND (playlists.is_public OR playlists.user_id = (SELECT auth.uid()))
      )
    )
  );

CREATE POLICY "users_can_manage_own_tracks"
  ON public.tracks
  FOR ALL
  USING (
    (SELECT auth.uid()) IS NOT NULL AND
    user_id = (SELECT auth.uid())
  );

-- Storage Policies
CREATE POLICY "users_can_upload_posts"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'posts' AND
    (storage.foldername(name))[1] = (SELECT auth.uid())::text
  );

CREATE POLICY "users_can_delete_own_posts_storage"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'posts' AND
    (storage.foldername(name))[1] = (SELECT auth.uid())::text
  );

-- Add indexes to improve policy performance
CREATE INDEX IF NOT EXISTS idx_server_members_user_server ON server_members(user_id, server_id);
CREATE INDEX IF NOT EXISTS idx_channels_server_id ON channels(server_id);
CREATE INDEX IF NOT EXISTS idx_messages_channel_id ON messages(channel_id);
CREATE INDEX IF NOT EXISTS idx_playlist_tracks_track_playlist ON playlist_tracks(track_id, playlist_id);