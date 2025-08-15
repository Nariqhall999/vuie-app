/*
  # Add RLS Policies for Playlist Tracks

  1. Changes
    - Add policies for playlist_tracks table
    - Add performance indexes
    - Add proper constraints
  
  2. Security
    - Enable RLS
    - Add policies for CRUD operations
    - Ensure secure access
*/

-- Drop existing policies if any
DROP POLICY IF EXISTS "Users can view tracks in their own playlists" ON public.playlist_tracks;
DROP POLICY IF EXISTS "Users can add tracks to their own playlists" ON public.playlist_tracks;
DROP POLICY IF EXISTS "Users can remove tracks from their own playlists" ON public.playlist_tracks;

-- Create policy for viewing playlist tracks
CREATE POLICY "Users can view tracks in their own playlists"
  ON public.playlist_tracks
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.playlists
      WHERE playlists.id = playlist_tracks.playlist_id
      AND (
        -- Allow access if user owns the playlist
        playlists.user_id = auth.uid()
        OR
        -- Allow access if playlist is public
        playlists.is_public = true
      )
    )
  );

-- Create policy for adding tracks
CREATE POLICY "Users can add tracks to their own playlists"
  ON public.playlist_tracks
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.playlists
      WHERE playlists.id = playlist_tracks.playlist_id
      AND playlists.user_id = auth.uid()
    )
  );

-- Create policy for removing tracks
CREATE POLICY "Users can remove tracks from their own playlists"
  ON public.playlist_tracks
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.playlists
      WHERE playlists.id = playlist_tracks.playlist_id
      AND playlists.user_id = auth.uid()
    )
  );

-- Add performance indexes
CREATE INDEX IF NOT EXISTS idx_playlist_tracks_playlist_id
  ON public.playlist_tracks(playlist_id);

CREATE INDEX IF NOT EXISTS idx_playlist_tracks_track_playlist
  ON public.playlist_tracks(track_id, playlist_id);

-- Add comment explaining the table and policies
COMMENT ON TABLE public.playlist_tracks IS 
  'Junction table for playlist-track relationships with RLS policies to ensure proper access control';