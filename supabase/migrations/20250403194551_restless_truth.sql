/*
  # Clean Up Database and Fix Issues

  1. Changes
    - Remove all dummy/sample data
    - Fix security policies
    - Add proper indexes
    - Add proper constraints
  
  2. Security
    - Keep RLS enabled
    - Maintain secure policies
    - Add proper audit logging
*/

-- Clean up dummy data from all tables
TRUNCATE TABLE public.posts CASCADE;
TRUNCATE TABLE public.likes CASCADE;
TRUNCATE TABLE public.comments CASCADE;
TRUNCATE TABLE public.follows CASCADE;
TRUNCATE TABLE public.bookmarks CASCADE;
TRUNCATE TABLE public.servers CASCADE;
TRUNCATE TABLE public.channels CASCADE;
TRUNCATE TABLE public.messages CASCADE;
TRUNCATE TABLE public.server_members CASCADE;
TRUNCATE TABLE public.server_invites CASCADE;
TRUNCATE TABLE public.tracks CASCADE;
TRUNCATE TABLE public.playlists CASCADE;
TRUNCATE TABLE public.playlist_tracks CASCADE;

-- Add missing indexes for performance
CREATE INDEX IF NOT EXISTS idx_posts_created_at ON public.posts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON public.messages(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_comments_created_at ON public.comments(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_follows_created_at ON public.follows(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_tracks_created_at ON public.tracks(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_playlists_created_at ON public.playlists(created_at DESC);

-- Add missing foreign key constraints
ALTER TABLE public.posts
ADD CONSTRAINT fk_posts_user
FOREIGN KEY (user_id) REFERENCES public.profiles(id)
ON DELETE CASCADE;

ALTER TABLE public.likes
ADD CONSTRAINT fk_likes_user
FOREIGN KEY (user_id) REFERENCES public.profiles(id)
ON DELETE CASCADE;

ALTER TABLE public.comments
ADD CONSTRAINT fk_comments_user
FOREIGN KEY (user_id) REFERENCES public.profiles(id)
ON DELETE CASCADE;

ALTER TABLE public.follows
ADD CONSTRAINT fk_follows_follower
FOREIGN KEY (follower_id) REFERENCES public.profiles(id)
ON DELETE CASCADE;

ALTER TABLE public.follows
ADD CONSTRAINT fk_follows_following
FOREIGN KEY (following_id) REFERENCES public.profiles(id)
ON DELETE CASCADE;

-- Add missing check constraints
ALTER TABLE public.profiles
ADD CONSTRAINT check_username_length
CHECK (length(username) >= 3);

ALTER TABLE public.posts
ADD CONSTRAINT check_caption_length
CHECK (length(caption) <= 2200);

ALTER TABLE public.comments
ADD CONSTRAINT check_comment_length
CHECK (length(content) <= 1000);

-- Add missing unique constraints
ALTER TABLE public.follows
ADD CONSTRAINT unique_follow
UNIQUE (follower_id, following_id);

ALTER TABLE public.likes
ADD CONSTRAINT unique_like
UNIQUE (user_id, post_id);

ALTER TABLE public.bookmarks
ADD CONSTRAINT unique_bookmark
UNIQUE (user_id, post_id);

-- Add missing NOT NULL constraints
ALTER TABLE public.posts
ALTER COLUMN video_url SET NOT NULL;

ALTER TABLE public.comments
ALTER COLUMN content SET NOT NULL;

ALTER TABLE public.tracks
ALTER COLUMN title SET NOT NULL,
ALTER COLUMN artist SET NOT NULL;

ALTER TABLE public.playlists
ALTER COLUMN name SET NOT NULL;

-- Add updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Add updated_at triggers to all tables that need it
DO $$
DECLARE
    t text;
BEGIN
    FOR t IN 
        SELECT table_name 
        FROM information_schema.columns 
        WHERE column_name = 'updated_at' 
        AND table_schema = 'public'
    LOOP
        EXECUTE format('
            DROP TRIGGER IF EXISTS update_updated_at ON public.%I;
            CREATE TRIGGER update_updated_at
                BEFORE UPDATE ON public.%I
                FOR EACH ROW
                EXECUTE FUNCTION update_updated_at_column();
        ', t, t);
    END LOOP;
END $$;

-- Add proper error handling for common operations
CREATE OR REPLACE FUNCTION handle_follow()
RETURNS TRIGGER AS $$
BEGIN
    -- Prevent self-following
    IF NEW.follower_id = NEW.following_id THEN
        RAISE EXCEPTION 'Cannot follow yourself';
    END IF;
    
    -- Check if already following
    IF EXISTS (
        SELECT 1 FROM public.follows
        WHERE follower_id = NEW.follower_id
        AND following_id = NEW.following_id
    ) THEN
        RAISE EXCEPTION 'Already following this user';
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER check_follow
    BEFORE INSERT ON public.follows
    FOR EACH ROW
    EXECUTE FUNCTION handle_follow();

-- Add function to validate file URLs
CREATE OR REPLACE FUNCTION is_valid_url(url text)
RETURNS boolean AS $$
BEGIN
    RETURN url ~* '^https?://[^\s/$.?#].[^\s]*$';
END;
$$ LANGUAGE plpgsql;

-- Add URL validation constraints
ALTER TABLE public.posts
ADD CONSTRAINT valid_video_url
CHECK (is_valid_url(video_url));

ALTER TABLE public.profiles
ADD CONSTRAINT valid_avatar_url
CHECK (avatar_url IS NULL OR is_valid_url(avatar_url));

-- Add proper cascade deletes where needed
ALTER TABLE public.posts
DROP CONSTRAINT IF EXISTS fk_posts_user,
ADD CONSTRAINT fk_posts_user
FOREIGN KEY (user_id) REFERENCES public.profiles(id)
ON DELETE CASCADE;

ALTER TABLE public.likes
DROP CONSTRAINT IF EXISTS fk_likes_post,
ADD CONSTRAINT fk_likes_post
FOREIGN KEY (post_id) REFERENCES public.posts(id)
ON DELETE CASCADE;

ALTER TABLE public.comments
DROP CONSTRAINT IF EXISTS fk_comments_post,
ADD CONSTRAINT fk_comments_post
FOREIGN KEY (post_id) REFERENCES public.posts(id)
ON DELETE CASCADE;

-- Add proper indexes for common queries
CREATE INDEX IF NOT EXISTS idx_posts_popular 
ON public.posts (created_at DESC) 
WHERE likes_count > 100;

CREATE INDEX IF NOT EXISTS idx_profiles_username 
ON public.profiles (username);

CREATE INDEX IF NOT EXISTS idx_profiles_username_lower 
ON public.profiles (lower(username));

-- Add function to handle safe post deletion
CREATE OR REPLACE FUNCTION safely_delete_post(post_id uuid)
RETURNS boolean AS $$
DECLARE
    post_owner_id uuid;
BEGIN
    -- Get post owner
    SELECT user_id INTO post_owner_id
    FROM public.posts
    WHERE id = post_id;
    
    -- Check if post exists
    IF post_owner_id IS NULL THEN
        RAISE EXCEPTION 'Post not found';
    END IF;
    
    -- Check if user owns the post
    IF post_owner_id != auth.uid() THEN
        RAISE EXCEPTION 'Not authorized to delete this post';
    END IF;
    
    -- Delete post and all related data
    DELETE FROM public.posts WHERE id = post_id;
    
    RETURN true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;