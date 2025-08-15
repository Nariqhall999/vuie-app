/*
  # Add Music System Tables

  1. New Tables
    - `tracks`
      - Stores music tracks uploaded by users
      - Contains metadata and file URLs
    
    - `playlists`
      - Stores user-created playlists
      - Contains playlist metadata
    
    - `playlist_tracks`
      - Junction table for playlist-track relationships
      - Stores track order within playlists

  2. Security
    - Enable RLS on all tables
    - Add policies for CRUD operations
    - Protect user data while allowing social features
*/

-- Create tracks table
CREATE TABLE public.tracks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES public.profiles ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  artist text NOT NULL,
  duration integer NOT NULL,
  cover_url text,
  audio_url text NOT NULL,
  likes_count bigint DEFAULT 0,
  genre text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.tracks ENABLE ROW LEVEL SECURITY;

-- Create playlists table
CREATE TABLE public.playlists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES public.profiles ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  description text,
  cover_url text,
  is_public boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.playlists ENABLE ROW LEVEL SECURITY;

-- Create playlist_tracks junction table
CREATE TABLE public.playlist_tracks (
  playlist_id uuid REFERENCES public.playlists ON DELETE CASCADE NOT NULL,
  track_id uuid REFERENCES public.tracks ON DELETE CASCADE NOT NULL,
  position integer NOT NULL,
  added_at timestamptz DEFAULT now(),
  PRIMARY KEY (playlist_id, track_id)
);

ALTER TABLE public.playlist_tracks ENABLE ROW LEVEL SECURITY;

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
CREATE POLICY "Public playlists are viewable by everyone"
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
CREATE POLICY "Playlist tracks are viewable with playlist"
  ON public.playlist_tracks
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.playlists
      WHERE id = playlist_tracks.playlist_id
      AND (is_public OR user_id = auth.uid())
    )
  );

CREATE POLICY "Users can manage tracks in own playlists"
  ON public.playlist_tracks
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.playlists
      WHERE id = playlist_tracks.playlist_id
      AND user_id = auth.uid()
    )
  );

-- Add music stats to profiles
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS tracks_count bigint DEFAULT 0,
ADD COLUMN IF NOT EXISTS playlists_count bigint DEFAULT 0;

-- Function to update track counts
CREATE OR REPLACE FUNCTION public.update_track_counts()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.profiles
    SET tracks_count = tracks_count + 1
    WHERE id = NEW.user_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.profiles
    SET tracks_count = tracks_count - 1
    WHERE id = OLD.user_id;
  END IF;
  RETURN NULL;
END;
$$;

-- Function to update playlist counts
CREATE OR REPLACE FUNCTION public.update_playlist_counts()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.profiles
    SET playlists_count = playlists_count + 1
    WHERE id = NEW.user_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.profiles
    SET playlists_count = playlists_count - 1
    WHERE id = OLD.user_id;
  END IF;
  RETURN NULL;
END;
$$;

-- Triggers for count updates
CREATE TRIGGER on_track_change
  AFTER INSERT OR DELETE ON public.tracks
  FOR EACH ROW EXECUTE FUNCTION public.update_track_counts();

CREATE TRIGGER on_playlist_change
  AFTER INSERT OR DELETE ON public.playlists
  FOR EACH ROW EXECUTE FUNCTION public.update_playlist_counts();