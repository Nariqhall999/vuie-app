/*
  # Fix Database Policies and Performance

  1. Changes
    - Drop all existing policies
    - Recreate policies with proper indexes
    - Add performance optimizations
    - Fix security issues
  
  2. Security
    - Enable RLS on all tables
    - Add proper policies for all operations
    - Ensure data integrity
*/

-- Drop all existing policies
DO $$ 
BEGIN
  -- Profile policies
  DROP POLICY IF EXISTS "Profiles are viewable by everyone" ON public.profiles;
  DROP POLICY IF EXISTS "Users can create own profile" ON public.profiles;
  DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
  
  -- Post policies
  DROP POLICY IF EXISTS "Posts are viewable by everyone" ON public.posts;
  DROP POLICY IF EXISTS "Users can create posts" ON public.posts;
  DROP POLICY IF EXISTS "Users can update own posts" ON public.posts;
  DROP POLICY IF EXISTS "Users can delete own posts" ON public.posts;
  
  -- Like policies
  DROP POLICY IF EXISTS "Likes are viewable by everyone" ON public.likes;
  DROP POLICY IF EXISTS "Authenticated users can like posts" ON public.likes;
  DROP POLICY IF EXISTS "Users can unlike (delete) own likes" ON public.likes;
  
  -- Comment policies
  DROP POLICY IF EXISTS "Comments are viewable by everyone" ON public.comments;
  DROP POLICY IF EXISTS "Authenticated users can comment" ON public.comments;
  DROP POLICY IF EXISTS "Users can update own comments" ON public.comments;
  DROP POLICY IF EXISTS "Users can delete own comments" ON public.comments;
  
  -- Follow policies
  DROP POLICY IF EXISTS "Follow relationships are viewable by everyone" ON public.follows;
  DROP POLICY IF EXISTS "Authenticated users can follow others" ON public.follows;
  DROP POLICY IF EXISTS "Users can unfollow (delete)" ON public.follows;
  
  -- Bookmark policies
  DROP POLICY IF EXISTS "Users can view own bookmarks" ON public.bookmarks;
  DROP POLICY IF EXISTS "Authenticated users can bookmark posts" ON public.bookmarks;
  DROP POLICY IF EXISTS "Users can remove own bookmarks" ON public.bookmarks;
  
  -- Server policies
  DROP POLICY IF EXISTS "anyone_can_view_servers" ON public.servers;
  DROP POLICY IF EXISTS "authenticated_users_can_create_servers" ON public.servers;
  DROP POLICY IF EXISTS "owners_can_update_servers" ON public.servers;
  DROP POLICY IF EXISTS "owners_can_delete_servers" ON public.servers;
  
  -- Channel policies
  DROP POLICY IF EXISTS "view_channels" ON public.channels;
  DROP POLICY IF EXISTS "manage_channels" ON public.channels;
  
  -- Message policies
  DROP POLICY IF EXISTS "view_messages" ON public.messages;
  DROP POLICY IF EXISTS "send_messages" ON public.messages;
  DROP POLICY IF EXISTS "delete_own_messages" ON public.messages;
  
  -- Server member policies
  DROP POLICY IF EXISTS "view_members" ON public.server_members;
  DROP POLICY IF EXISTS "manage_members" ON public.server_members;
  
  -- Server invite policies
  DROP POLICY IF EXISTS "Server members can view invites" ON public.server_invites;
  DROP POLICY IF EXISTS "Server owners and admins can create invites" ON public.server_invites;
  DROP POLICY IF EXISTS "Server owners and admins can delete invites" ON public.server_invites;
  
  -- Track policies
  DROP POLICY IF EXISTS "Tracks are viewable by everyone" ON public.tracks;
  DROP POLICY IF EXISTS "Users can create tracks" ON public.tracks;
  DROP POLICY IF EXISTS "Users can update own tracks" ON public.tracks;
  DROP POLICY IF EXISTS "Users can delete own tracks" ON public.tracks;
  
  -- Playlist policies
  DROP POLICY IF EXISTS "Public playlists are viewable by everyone" ON public.playlists;
  DROP POLICY IF EXISTS "Users can create playlists" ON public.playlists;
  DROP POLICY IF EXISTS "Users can update own playlists" ON public.playlists;
  DROP POLICY IF EXISTS "Users can delete own playlists" ON public.playlists;
  
  -- Playlist tracks policies
  DROP POLICY IF EXISTS "Playlist tracks are viewable with playlist" ON public.playlist_tracks;
  DROP POLICY IF EXISTS "Users can manage tracks in own playlists" ON public.playlist_tracks;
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

-- Create optimized indexes
CREATE INDEX IF NOT EXISTS idx_posts_user_id ON public.posts(user_id);
CREATE INDEX IF NOT EXISTS idx_posts_created_at ON public.posts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_likes_post_id ON public.likes(post_id);
CREATE INDEX IF NOT EXISTS idx_likes_user_id ON public.likes(user_id);
CREATE INDEX IF NOT EXISTS idx_comments_post_id ON public.comments(post_id);
CREATE INDEX IF NOT EXISTS idx_comments_user_id ON public.comments(user_id);
CREATE INDEX IF NOT EXISTS idx_follows_follower_id ON public.follows(follower_id);
CREATE INDEX IF NOT EXISTS idx_follows_following_id ON public.follows(following_id);
CREATE INDEX IF NOT EXISTS idx_messages_channel_id ON public.messages(channel_id);
CREATE INDEX IF NOT EXISTS idx_channels_server_id ON public.channels(server_id);
CREATE INDEX IF NOT EXISTS idx_server_members_server_id ON public.server_members(server_id);
CREATE INDEX IF NOT EXISTS idx_server_members_user_id ON public.server_members(user_id);
CREATE INDEX IF NOT EXISTS idx_tracks_user_id ON public.tracks(user_id);
CREATE INDEX IF NOT EXISTS idx_playlists_user_id ON public.playlists(user_id);

-- Profile Policies
CREATE POLICY "Profiles are viewable by everyone"
  ON public.profiles
  FOR SELECT
  USING (true);

CREATE POLICY "Users can create own profile"
  ON public.profiles
  FOR INSERT
  WITH CHECK (
    auth.uid() = id AND
    (
      SELECT COUNT(*)
      FROM public.profiles
      WHERE id = auth.uid()
    ) = 0
  );

CREATE POLICY "Users can update own profile"
  ON public.profiles
  FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Post Policies
CREATE POLICY "Posts are viewable by everyone"
  ON public.posts
  FOR SELECT
  USING (true);

CREATE POLICY "Users can create posts"
  ON public.posts
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own posts"
  ON public.posts
  FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own posts"
  ON public.posts
  FOR DELETE
  USING (auth.uid() = user_id);

-- Like Policies
CREATE POLICY "Likes are viewable by everyone"
  ON public.likes
  FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can like posts"
  ON public.likes
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can unlike own likes"
  ON public.likes
  FOR DELETE
  USING (auth.uid() = user_id);

-- Comment Policies
CREATE POLICY "Comments are viewable by everyone"
  ON public.comments
  FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can comment"
  ON public.comments
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own comments"
  ON public.comments
  FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own comments"
  ON public.comments
  FOR DELETE
  USING (auth.uid() = user_id);

-- Follow Policies
CREATE POLICY "Follow relationships are viewable by everyone"
  ON public.follows
  FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can follow others"
  ON public.follows
  FOR INSERT
  WITH CHECK (auth.uid() = follower_id);

CREATE POLICY "Users can unfollow"
  ON public.follows
  FOR DELETE
  USING (auth.uid() = follower_id);

-- Bookmark Policies
CREATE POLICY "Users can view own bookmarks"
  ON public.bookmarks
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Authenticated users can bookmark posts"
  ON public.bookmarks
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can remove own bookmarks"
  ON public.bookmarks
  FOR DELETE
  USING (auth.uid() = user_id);

-- Server Policies
CREATE POLICY "Anyone can view servers"
  ON public.servers
  FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can create servers"
  ON public.servers
  FOR INSERT
  WITH CHECK (
    auth.uid() IS NOT NULL AND
    owner_id = auth.uid()
  );

CREATE POLICY "Owners can update servers"
  ON public.servers
  FOR UPDATE
  USING (owner_id = auth.uid());

CREATE POLICY "Owners can delete servers"
  ON public.servers
  FOR DELETE
  USING (owner_id = auth.uid());

-- Channel Policies
CREATE POLICY "Members can view channels"
  ON public.channels
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM server_members
      WHERE server_members.server_id = channels.server_id
      AND server_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Admins can manage channels"
  ON public.channels
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM server_members
      WHERE server_members.server_id = channels.server_id
      AND server_members.user_id = auth.uid()
      AND server_members.role IN ('owner', 'admin')
    )
  );

-- Message Policies
CREATE POLICY "Members can view messages"
  ON public.messages
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM channels
      JOIN server_members ON server_members.server_id = channels.server_id
      WHERE channels.id = messages.channel_id
      AND server_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Members can send messages"
  ON public.messages
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM channels
      JOIN server_members ON server_members.server_id = channels.server_id
      WHERE channels.id = messages.channel_id
      AND server_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete own messages"
  ON public.messages
  FOR DELETE
  USING (user_id = auth.uid());

-- Server Member Policies
CREATE POLICY "Anyone can view members"
  ON public.server_members
  FOR SELECT
  USING (true);

CREATE POLICY "Owners can manage members"
  ON public.server_members
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM servers
      WHERE servers.id = server_members.server_id
      AND servers.owner_id = auth.uid()
    )
  );

-- Server Invite Policies
CREATE POLICY "Members can view invites"
  ON public.server_invites
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM server_members
      WHERE server_members.server_id = server_invites.server_id
      AND server_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Admins can create invites"
  ON public.server_invites
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM server_members
      WHERE server_members.server_id = server_invites.server_id
      AND server_members.user_id = auth.uid()
      AND server_members.role IN ('owner', 'admin')
    )
  );

CREATE POLICY "Admins can delete invites"
  ON public.server_invites
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM server_members
      WHERE server_members.server_id = server_invites.server_id
      AND server_members.user_id = auth.uid()
      AND server_members.role IN ('owner', 'admin')
    )
  );

-- Track Policies
CREATE POLICY "Tracks are viewable by everyone"
  ON public.tracks
  FOR SELECT
  USING (true);

CREATE POLICY "Users can create tracks"
  ON public.tracks
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own tracks"
  ON public.tracks
  FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own tracks"
  ON public.tracks
  FOR DELETE
  USING (auth.uid() = user_id);

-- Playlist Policies
CREATE POLICY "Public playlists are viewable"
  ON public.playlists
  FOR SELECT
  USING (is_public OR auth.uid() = user_id);

CREATE POLICY "Users can create playlists"
  ON public.playlists
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own playlists"
  ON public.playlists
  FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own playlists"
  ON public.playlists
  FOR DELETE
  USING (auth.uid() = user_id);

-- Playlist Tracks Policies
CREATE POLICY "Playlist tracks are viewable"
  ON public.playlist_tracks
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.playlists
      WHERE id = playlist_tracks.playlist_id
      AND (is_public OR user_id = auth.uid())
    )
  );

CREATE POLICY "Users can manage playlist tracks"
  ON public.playlist_tracks
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.playlists
      WHERE id = playlist_tracks.playlist_id
      AND user_id = auth.uid()
    )
  );

-- Add performance hints
ALTER TABLE public.posts SET (autovacuum_vacuum_scale_factor = 0.05);
ALTER TABLE public.messages SET (autovacuum_vacuum_scale_factor = 0.05);
ALTER TABLE public.likes SET (autovacuum_vacuum_scale_factor = 0.05);
ALTER TABLE public.comments SET (autovacuum_vacuum_scale_factor = 0.05);

-- Add partial indexes for common queries
CREATE INDEX IF NOT EXISTS idx_posts_popular ON public.posts (created_at DESC)
WHERE likes_count > 100;

CREATE INDEX IF NOT EXISTS idx_messages_unread ON public.messages (created_at DESC)
WHERE user_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_playlists_public ON public.playlists (created_at DESC)
WHERE is_public = true;