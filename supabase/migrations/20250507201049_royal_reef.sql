/*
  # Merge Track Policies

  1. Changes
    - Drop existing track policies
    - Create new optimized SELECT policy
    - Add performance indexes
  
  2. Security
    - Maintain existing security rules
    - Optimize performance with subqueries
*/

-- Drop existing track policies
DROP POLICY IF EXISTS "users_can_manage_own_tracks" ON public.tracks;
DROP POLICY IF EXISTS "users_can_view_authorized_tracks" ON public.tracks;

-- Create new optimized policy
CREATE POLICY "can_read_tracks"
  ON public.tracks
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1
      FROM (
        SELECT auth.uid() AS uid
      ) u
      WHERE (
        -- User owns the track
        u.uid = tracks.user_id
        OR
        -- User has access through playlists
        EXISTS (
          SELECT 1
          FROM playlists
          JOIN playlist_tracks ON playlist_tracks.playlist_id = playlists.id
          WHERE playlist_tracks.track_id = tracks.id
          AND (
            playlists.is_public
            OR
            playlists.user_id = u.uid
          )
        )
      )
    )
  );

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_tracks_user_id ON public.tracks(user_id);
CREATE INDEX IF NOT EXISTS idx_playlist_tracks_track_playlist ON public.playlist_tracks(track_id, playlist_id);

-- Add comment explaining the policy
COMMENT ON POLICY "can_read_tracks" ON public.tracks IS 
  'Allows track access to owners and users with playlist access, optimized for performance';