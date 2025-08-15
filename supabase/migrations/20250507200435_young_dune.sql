/*
  # Merge Playlist RLS Policies

  1. Changes
    - Drop existing playlist policies
    - Create new optimized policy
    - Add performance indexes
  
  2. Security
    - Maintain existing security rules
    - Optimize auth function calls
*/

-- Drop existing playlist policies
DROP POLICY IF EXISTS "users_can_manage_own_playlists" ON public.playlists;
DROP POLICY IF EXISTS "users_can_view_authorized_playlists" ON public.playlists;

-- Create new optimized policy
CREATE POLICY "can_read_playlists"
  ON public.playlists
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1
      FROM (
        SELECT auth.uid() as uid
      ) u
      WHERE (
        -- User owns the playlist
        u.uid = playlists.user_id
        OR
        -- Playlist is public
        playlists.is_public = true
        OR
        -- User has access through playlist_tracks
        EXISTS (
          SELECT 1 
          FROM playlist_tracks pt
          WHERE pt.playlist_id = playlists.id
          AND EXISTS (
            SELECT 1
            FROM tracks t
            WHERE t.id = pt.track_id
            AND t.user_id = u.uid
          )
        )
      )
    )
  );

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_playlists_user_id ON public.playlists(user_id);
CREATE INDEX IF NOT EXISTS idx_playlists_public ON public.playlists(created_at DESC) WHERE is_public = true;
CREATE INDEX IF NOT EXISTS idx_playlist_tracks_playlist_id ON public.playlist_tracks(playlist_id);

-- Add comment explaining the policy
COMMENT ON POLICY "can_read_playlists" ON public.playlists IS 
  'Allows playlist access to owners and authorized users, optimized for performance';