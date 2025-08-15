-- Drop existing policies
DROP POLICY IF EXISTS "Users can view tracks in their own playlists" ON public.playlist_tracks;
DROP POLICY IF EXISTS "Users can add tracks to their own playlists" ON public.playlist_tracks;
DROP POLICY IF EXISTS "Users can remove tracks from their own playlists" ON public.playlist_tracks;

-- Create optimized policy for viewing playlist tracks
CREATE POLICY "Users can view tracks in their own playlists"
  ON public.playlist_tracks
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1
      FROM (SELECT auth.uid() AS uid) u
      JOIN playlists ON playlists.id = playlist_tracks.playlist_id
      WHERE (
        -- Allow access if user owns the playlist
        playlists.user_id = u.uid
        OR
        -- Allow access if playlist is public
        playlists.is_public = true
      )
    )
  );

-- Create optimized policy for adding tracks
CREATE POLICY "Users can add tracks to their own playlists"
  ON public.playlist_tracks
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM (SELECT auth.uid() AS uid) u
      JOIN playlists ON playlists.id = playlist_tracks.playlist_id
      WHERE playlists.user_id = u.uid
    )
  );

-- Create optimized policy for removing tracks
CREATE POLICY "Users can remove tracks from their own playlists"
  ON public.playlist_tracks
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1
      FROM (SELECT auth.uid() AS uid) u
      JOIN playlists ON playlists.id = playlist_tracks.playlist_id
      WHERE playlists.user_id = u.uid
    )
  );

-- Add performance indexes
CREATE INDEX IF NOT EXISTS idx_playlist_tracks_playlist_id
  ON public.playlist_tracks(playlist_id);

CREATE INDEX IF NOT EXISTS idx_playlist_tracks_track_playlist
  ON public.playlist_tracks(track_id, playlist_id);

-- Add comments explaining the optimization
COMMENT ON TABLE public.playlist_tracks IS 
  'Junction table for playlist-track relationships with optimized RLS policies to ensure proper access control';

COMMENT ON POLICY "Users can view tracks in their own playlists" ON public.playlist_tracks IS
  'Allows users to view tracks in their own playlists with optimized auth.uid() evaluation';

COMMENT ON POLICY "Users can add tracks to their own playlists" ON public.playlist_tracks IS
  'Allows users to add tracks to their own playlists with optimized auth.uid() evaluation';

COMMENT ON POLICY "Users can remove tracks from their own playlists" ON public.playlist_tracks IS
  'Allows users to remove tracks from their own playlists with optimized auth.uid() evaluation';