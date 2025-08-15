/*
  # Optimize All RLS Policies for Performance

  1. RLS Policy Optimizations
    - Replace all auth.<function>() calls with (SELECT auth.<function>())
    - Consolidate multiple policies where possible
    - Add missing policies for tables with RLS enabled

  2. Function Security Improvements
    - Set SECURITY DEFINER where needed
    - Fix search_path issues

  3. Performance Improvements
    - Prevent per-row re-evaluation of auth functions
    - Optimize policy logic
*/

-- Fix update_updated_at_column function with proper search_path
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
SECURITY DEFINER
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Fix uid() function with proper search_path
CREATE OR REPLACE FUNCTION public.uid()
RETURNS uuid
LANGUAGE sql
SET search_path = public
SECURITY DEFINER
AS $$
  SELECT COALESCE(
    nullif(current_setting('request.jwt.claim.sub', true), ''),
    (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub')
  )::uuid
$$;

-- Optimize profiles table policies
DROP POLICY IF EXISTS "authenticated_users_can_view_profiles" ON public.profiles;
DROP POLICY IF EXISTS "users_can_create_own_profile" ON public.profiles;
DROP POLICY IF EXISTS "users_can_update_own_profile" ON public.profiles;

CREATE POLICY "profiles_select_policy" ON public.profiles
  FOR SELECT
  TO public
  USING ((SELECT auth.uid()) IS NOT NULL);

CREATE POLICY "profiles_insert_policy" ON public.profiles
  FOR INSERT
  TO public
  WITH CHECK (
    (SELECT auth.uid()) = id AND 
    (SELECT auth.uid()) IS NOT NULL AND 
    (SELECT count(*) FROM profiles WHERE id = (SELECT auth.uid())) = 0
  );

CREATE POLICY "profiles_update_policy" ON public.profiles
  FOR UPDATE
  TO public
  USING ((SELECT auth.uid()) = id)
  WITH CHECK ((SELECT auth.uid()) = id);

-- Optimize posts table policies
DROP POLICY IF EXISTS "authenticated_users_can_view_posts" ON public.posts;
DROP POLICY IF EXISTS "users_can_create_posts" ON public.posts;
DROP POLICY IF EXISTS "users_can_delete_own_posts" ON public.posts;
DROP POLICY IF EXISTS "users_can_update_own_posts" ON public.posts;

CREATE POLICY "posts_select_policy" ON public.posts
  FOR SELECT
  TO public
  USING ((SELECT auth.uid()) IS NOT NULL);

CREATE POLICY "posts_insert_policy" ON public.posts
  FOR INSERT
  TO public
  WITH CHECK (
    (SELECT auth.uid()) IS NOT NULL AND 
    (SELECT auth.uid()) = user_id
  );

CREATE POLICY "posts_update_policy" ON public.posts
  FOR UPDATE
  TO public
  USING ((SELECT auth.uid()) IS NOT NULL AND (SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "posts_delete_policy" ON public.posts
  FOR DELETE
  TO public
  USING ((SELECT auth.uid()) IS NOT NULL AND (SELECT auth.uid()) = user_id);

-- Optimize likes table policies
DROP POLICY IF EXISTS "authenticated_users_can_view_likes" ON public.likes;
DROP POLICY IF EXISTS "users_can_like_posts" ON public.likes;
DROP POLICY IF EXISTS "users_can_unlike_own_likes" ON public.likes;

CREATE POLICY "likes_select_policy" ON public.likes
  FOR SELECT
  TO public
  USING ((SELECT auth.uid()) IS NOT NULL);

CREATE POLICY "likes_insert_policy" ON public.likes
  FOR INSERT
  TO public
  WITH CHECK (
    (SELECT auth.uid()) IS NOT NULL AND 
    (SELECT auth.uid()) = user_id
  );

CREATE POLICY "likes_delete_policy" ON public.likes
  FOR DELETE
  TO public
  USING ((SELECT auth.uid()) IS NOT NULL AND (SELECT auth.uid()) = user_id);

-- Optimize comments table policies
DROP POLICY IF EXISTS "authenticated_users_can_view_comments" ON public.comments;
DROP POLICY IF EXISTS "users_can_create_comments" ON public.comments;
DROP POLICY IF EXISTS "users_can_delete_own_comments" ON public.comments;
DROP POLICY IF EXISTS "users_can_update_own_comments" ON public.comments;

CREATE POLICY "comments_select_policy" ON public.comments
  FOR SELECT
  TO public
  USING ((SELECT auth.uid()) IS NOT NULL);

CREATE POLICY "comments_insert_policy" ON public.comments
  FOR INSERT
  TO public
  WITH CHECK (
    (SELECT auth.uid()) IS NOT NULL AND 
    (SELECT auth.uid()) = user_id
  );

CREATE POLICY "comments_update_policy" ON public.comments
  FOR UPDATE
  TO public
  USING ((SELECT auth.uid()) IS NOT NULL AND (SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "comments_delete_policy" ON public.comments
  FOR DELETE
  TO public
  USING ((SELECT auth.uid()) IS NOT NULL AND (SELECT auth.uid()) = user_id);

-- Optimize follows table policies
DROP POLICY IF EXISTS "authenticated_users_can_view_follows" ON public.follows;
DROP POLICY IF EXISTS "users_can_follow_others" ON public.follows;
DROP POLICY IF EXISTS "users_can_unfollow" ON public.follows;

CREATE POLICY "follows_select_policy" ON public.follows
  FOR SELECT
  TO public
  USING ((SELECT auth.uid()) IS NOT NULL);

CREATE POLICY "follows_insert_policy" ON public.follows
  FOR INSERT
  TO public
  WITH CHECK (
    (SELECT auth.uid()) IS NOT NULL AND 
    (SELECT auth.uid()) = follower_id AND 
    follower_id <> following_id
  );

CREATE POLICY "follows_delete_policy" ON public.follows
  FOR DELETE
  TO public
  USING ((SELECT auth.uid()) IS NOT NULL AND (SELECT auth.uid()) = follower_id);

-- Optimize bookmarks table policies
DROP POLICY IF EXISTS "Users can view their own bookmarks" ON public.bookmarks;
DROP POLICY IF EXISTS "Users can create bookmarks" ON public.bookmarks;
DROP POLICY IF EXISTS "Users can delete their own bookmarks" ON public.bookmarks;

CREATE POLICY "bookmarks_select_policy" ON public.bookmarks
  FOR SELECT
  TO public
  USING ((SELECT auth.uid()) IS NOT NULL AND (SELECT auth.uid()) = user_id);

CREATE POLICY "bookmarks_insert_policy" ON public.bookmarks
  FOR INSERT
  TO public
  WITH CHECK (
    (SELECT auth.uid()) IS NOT NULL AND 
    (SELECT auth.uid()) = user_id
  );

CREATE POLICY "bookmarks_delete_policy" ON public.bookmarks
  FOR DELETE
  TO public
  USING ((SELECT auth.uid()) IS NOT NULL AND (SELECT auth.uid()) = user_id);

-- Optimize servers table policies
DROP POLICY IF EXISTS "authenticated_users_can_view_servers" ON public.servers;
DROP POLICY IF EXISTS "owners_can_delete_servers" ON public.servers;
DROP POLICY IF EXISTS "owners_can_update_servers" ON public.servers;
DROP POLICY IF EXISTS "users_can_create_servers" ON public.servers;

CREATE POLICY "servers_select_policy" ON public.servers
  FOR SELECT
  TO public
  USING (
    (SELECT auth.uid()) IS NOT NULL AND (
      owner_id = (SELECT auth.uid()) OR 
      is_public = true OR 
      EXISTS (
        SELECT 1 FROM server_members 
        WHERE server_id = servers.id AND user_id = (SELECT auth.uid())
      )
    )
  );

CREATE POLICY "servers_insert_policy" ON public.servers
  FOR INSERT
  TO public
  WITH CHECK (
    (SELECT auth.uid()) IS NOT NULL AND 
    (SELECT auth.uid()) = owner_id
  );

CREATE POLICY "servers_update_policy" ON public.servers
  FOR UPDATE
  TO public
  USING ((SELECT auth.uid()) = owner_id)
  WITH CHECK ((SELECT auth.uid()) = owner_id);

CREATE POLICY "servers_delete_policy" ON public.servers
  FOR DELETE
  TO public
  USING ((SELECT auth.uid()) = owner_id);

-- Optimize server_members table policies
DROP POLICY IF EXISTS "Server owners can update member roles" ON public.server_members;
DROP POLICY IF EXISTS "Users can join servers" ON public.server_members;
DROP POLICY IF EXISTS "Users can leave servers or be removed by owners" ON public.server_members;
DROP POLICY IF EXISTS "Users can view server memberships" ON public.server_members;

CREATE POLICY "server_members_select_policy" ON public.server_members
  FOR SELECT
  TO public
  USING (
    (SELECT auth.uid()) IS NOT NULL AND (
      user_id = (SELECT auth.uid()) OR 
      server_id IN (
        SELECT id FROM servers WHERE owner_id = (SELECT auth.uid())
      )
    )
  );

CREATE POLICY "server_members_insert_policy" ON public.server_members
  FOR INSERT
  TO public
  WITH CHECK (
    (SELECT auth.uid()) IS NOT NULL AND 
    user_id = (SELECT auth.uid()) AND (
      server_id IN (SELECT id FROM servers WHERE is_public = true) OR
      server_id IN (
        SELECT server_id FROM server_invites 
        WHERE (uses_left IS NULL OR uses_left > 0) AND 
              (expires_at IS NULL OR expires_at > now())
      )
    )
  );

CREATE POLICY "server_members_update_policy" ON public.server_members
  FOR UPDATE
  TO public
  USING (
    EXISTS (
      SELECT 1 FROM servers 
      WHERE id = server_members.server_id AND owner_id = (SELECT auth.uid())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM servers 
      WHERE id = server_members.server_id AND owner_id = (SELECT auth.uid())
    )
  );

CREATE POLICY "server_members_delete_policy" ON public.server_members
  FOR DELETE
  TO public
  USING (
    (SELECT auth.uid()) IS NOT NULL AND (
      user_id = (SELECT auth.uid()) OR 
      server_id IN (
        SELECT id FROM servers WHERE owner_id = (SELECT auth.uid())
      )
    )
  );

-- Optimize channels table policies
DROP POLICY IF EXISTS "can_read_channels" ON public.channels;

CREATE POLICY "channels_select_policy" ON public.channels
  FOR SELECT
  TO public
  USING (
    EXISTS (
      SELECT 1 FROM server_members 
      WHERE server_id = channels.server_id AND 
            user_id = (SELECT auth.uid()) AND
            (role = ANY (ARRAY['owner'::text, 'admin'::text, 'member'::text]))
    )
  );

-- Add missing policies for channels
CREATE POLICY "channels_insert_policy" ON public.channels
  FOR INSERT
  TO public
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM server_members 
      WHERE server_id = channels.server_id AND 
            user_id = (SELECT auth.uid()) AND
            role = ANY (ARRAY['owner'::text, 'admin'::text])
    )
  );

CREATE POLICY "channels_update_policy" ON public.channels
  FOR UPDATE
  TO public
  USING (
    EXISTS (
      SELECT 1 FROM server_members 
      WHERE server_id = channels.server_id AND 
            user_id = (SELECT auth.uid()) AND
            role = ANY (ARRAY['owner'::text, 'admin'::text])
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM server_members 
      WHERE server_id = channels.server_id AND 
            user_id = (SELECT auth.uid()) AND
            role = ANY (ARRAY['owner'::text, 'admin'::text])
    )
  );

CREATE POLICY "channels_delete_policy" ON public.channels
  FOR DELETE
  TO public
  USING (
    EXISTS (
      SELECT 1 FROM server_members 
      WHERE server_id = channels.server_id AND 
            user_id = (SELECT auth.uid()) AND
            role = ANY (ARRAY['owner'::text, 'admin'::text])
    )
  );

-- Optimize messages table policies
DROP POLICY IF EXISTS "members_can_send_messages" ON public.messages;
DROP POLICY IF EXISTS "members_can_view_messages" ON public.messages;
DROP POLICY IF EXISTS "users_can_delete_own_messages" ON public.messages;

CREATE POLICY "messages_select_policy" ON public.messages
  FOR SELECT
  TO public
  USING (
    (SELECT auth.uid()) IS NOT NULL AND 
    EXISTS (
      SELECT 1 FROM channels 
      JOIN server_members ON server_members.server_id = channels.server_id 
      WHERE channels.id = messages.channel_id AND 
            server_members.user_id = (SELECT auth.uid())
    )
  );

CREATE POLICY "messages_insert_policy" ON public.messages
  FOR INSERT
  TO public
  WITH CHECK (
    (SELECT auth.uid()) IS NOT NULL AND 
    (SELECT auth.uid()) = user_id AND
    EXISTS (
      SELECT 1 FROM channels 
      JOIN server_members ON server_members.server_id = channels.server_id 
      WHERE channels.id = messages.channel_id AND 
            server_members.user_id = (SELECT auth.uid())
    )
  );

CREATE POLICY "messages_delete_policy" ON public.messages
  FOR DELETE
  TO public
  USING ((SELECT auth.uid()) IS NOT NULL AND user_id = (SELECT auth.uid()));

-- Optimize server_invites table policies
DROP POLICY IF EXISTS "Server members can view invites" ON public.server_invites;
DROP POLICY IF EXISTS "Server owners and admins can create invites" ON public.server_invites;
DROP POLICY IF EXISTS "Server owners and admins can delete invites" ON public.server_invites;

CREATE POLICY "server_invites_select_policy" ON public.server_invites
  FOR SELECT
  TO public
  USING (
    EXISTS (
      SELECT 1 FROM server_members 
      WHERE server_id = server_invites.server_id AND 
            user_id = (SELECT auth.uid())
    )
  );

CREATE POLICY "server_invites_insert_policy" ON public.server_invites
  FOR INSERT
  TO public
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM server_members 
      WHERE server_id = server_invites.server_id AND 
            user_id = (SELECT auth.uid()) AND
            role = ANY (ARRAY['owner'::text, 'admin'::text])
    )
  );

CREATE POLICY "server_invites_delete_policy" ON public.server_invites
  FOR DELETE
  TO public
  USING (
    EXISTS (
      SELECT 1 FROM server_members 
      WHERE server_id = server_invites.server_id AND 
            user_id = (SELECT auth.uid()) AND
            role = ANY (ARRAY['owner'::text, 'admin'::text])
    )
  );

-- Optimize tracks table policies
DROP POLICY IF EXISTS "can_read_tracks" ON public.tracks;

CREATE POLICY "tracks_select_policy" ON public.tracks
  FOR SELECT
  TO public
  USING (
    (SELECT auth.uid()) = user_id OR 
    EXISTS (
      SELECT 1 FROM playlists 
      JOIN playlist_tracks ON playlist_tracks.playlist_id = playlists.id 
      WHERE playlist_tracks.track_id = tracks.id AND 
            (playlists.is_public OR playlists.user_id = (SELECT auth.uid()))
    )
  );

-- Add missing policies for tracks
CREATE POLICY "tracks_insert_policy" ON public.tracks
  FOR INSERT
  TO public
  WITH CHECK (
    (SELECT auth.uid()) IS NOT NULL AND 
    (SELECT auth.uid()) = user_id
  );

CREATE POLICY "tracks_update_policy" ON public.tracks
  FOR UPDATE
  TO public
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "tracks_delete_policy" ON public.tracks
  FOR DELETE
  TO public
  USING ((SELECT auth.uid()) = user_id);

-- Optimize playlists table policies
DROP POLICY IF EXISTS "can_read_playlists" ON public.playlists;

CREATE POLICY "playlists_select_policy" ON public.playlists
  FOR SELECT
  TO public
  USING (
    (SELECT auth.uid()) = user_id OR 
    is_public = true OR 
    EXISTS (
      SELECT 1 FROM playlist_tracks pt 
      JOIN tracks t ON t.id = pt.track_id 
      WHERE pt.playlist_id = playlists.id AND t.user_id = (SELECT auth.uid())
    )
  );

-- Add missing policies for playlists
CREATE POLICY "playlists_insert_policy" ON public.playlists
  FOR INSERT
  TO public
  WITH CHECK (
    (SELECT auth.uid()) IS NOT NULL AND 
    (SELECT auth.uid()) = user_id
  );

CREATE POLICY "playlists_update_policy" ON public.playlists
  FOR UPDATE
  TO public
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "playlists_delete_policy" ON public.playlists
  FOR DELETE
  TO public
  USING ((SELECT auth.uid()) = user_id);

-- Optimize playlist_tracks table policies
DROP POLICY IF EXISTS "Users can add tracks to their own playlists" ON public.playlist_tracks;
DROP POLICY IF EXISTS "Users can remove tracks from their own playlists" ON public.playlist_tracks;
DROP POLICY IF EXISTS "Users can view tracks in their own playlists" ON public.playlist_tracks;

CREATE POLICY "playlist_tracks_select_policy" ON public.playlist_tracks
  FOR SELECT
  TO public
  USING (
    EXISTS (
      SELECT 1 FROM playlists 
      WHERE id = playlist_tracks.playlist_id AND 
            (user_id = (SELECT auth.uid()) OR is_public = true)
    )
  );

CREATE POLICY "playlist_tracks_insert_policy" ON public.playlist_tracks
  FOR INSERT
  TO public
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM playlists 
      WHERE id = playlist_tracks.playlist_id AND user_id = (SELECT auth.uid())
    )
  );

CREATE POLICY "playlist_tracks_delete_policy" ON public.playlist_tracks
  FOR DELETE
  TO public
  USING (
    EXISTS (
      SELECT 1 FROM playlists 
      WHERE id = playlist_tracks.playlist_id AND user_id = (SELECT auth.uid())
    )
  );

-- Optimize stores table policies
DROP POLICY IF EXISTS "Users can view stores" ON public.stores;

CREATE POLICY "stores_select_policy" ON public.stores
  FOR SELECT
  TO public
  USING (
    is_active = true OR 
    (SELECT auth.uid()) = user_id
  );

-- Add missing policies for stores
CREATE POLICY "stores_insert_policy" ON public.stores
  FOR INSERT
  TO public
  WITH CHECK (
    (SELECT auth.uid()) IS NOT NULL AND 
    (SELECT auth.uid()) = user_id
  );

CREATE POLICY "stores_update_policy" ON public.stores
  FOR UPDATE
  TO public
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "stores_delete_policy" ON public.stores
  FOR DELETE
  TO public
  USING ((SELECT auth.uid()) = user_id);

-- Optimize products table policies
DROP POLICY IF EXISTS "Users can view products" ON public.products;

CREATE POLICY "products_select_policy" ON public.products
  FOR SELECT
  TO public
  USING (
    EXISTS (
      SELECT 1 FROM stores 
      WHERE id = products.store_id AND 
            (is_active = true OR user_id = (SELECT auth.uid()))
    )
  );

-- Add missing policies for products
CREATE POLICY "products_insert_policy" ON public.products
  FOR INSERT
  TO public
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM stores 
      WHERE id = products.store_id AND user_id = (SELECT auth.uid())
    )
  );

CREATE POLICY "products_update_policy" ON public.products
  FOR UPDATE
  TO public
  USING (
    EXISTS (
      SELECT 1 FROM stores 
      WHERE id = products.store_id AND user_id = (SELECT auth.uid())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM stores 
      WHERE id = products.store_id AND user_id = (SELECT auth.uid())
    )
  );

CREATE POLICY "products_delete_policy" ON public.products
  FOR DELETE
  TO public
  USING (
    EXISTS (
      SELECT 1 FROM stores 
      WHERE id = products.store_id AND user_id = (SELECT auth.uid())
    )
  );

-- Optimize security_audit_log table policies
DROP POLICY IF EXISTS "Admins can view security audit logs" ON public.security_audit_log;
DROP POLICY IF EXISTS "System can insert audit logs" ON public.security_audit_log;

CREATE POLICY "security_audit_log_select_policy" ON public.security_audit_log
  FOR SELECT
  TO public
  USING (
    (SELECT auth.uid()) IN (
      SELECT id FROM auth.users 
      WHERE raw_user_meta_data ->> 'role' = 'admin'
    )
  );

CREATE POLICY "security_audit_log_insert_policy" ON public.security_audit_log
  FOR INSERT
  TO public
  WITH CHECK ((SELECT auth.role()) = 'service_role');

-- Optimize profile_audit_log table policies (already done in previous migration, but ensuring consistency)
DROP POLICY IF EXISTS "Users or admins can view audit logs" ON public.profile_audit_log;

CREATE POLICY "profile_audit_log_select_policy" ON public.profile_audit_log
  FOR SELECT
  TO public
  USING (
    (SELECT auth.role()) = 'authenticated' AND (
      profile_id = (SELECT auth.uid()) OR 
      ((SELECT current_setting('request.jwt.claims', true))::jsonb ->> 'role') = 'admin'
    )
  );