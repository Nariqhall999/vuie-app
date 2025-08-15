/*
  # Optimize Server Members RLS Policy

  1. Changes
    - Drop existing policies
    - Create optimized policies with cached auth.uid()
    - Add performance indexes
  
  2. Security
    - Maintain existing security model
    - Improve query performance
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view their server memberships" ON public.server_members;
DROP POLICY IF EXISTS "Users can join servers with invite" ON public.server_members;
DROP POLICY IF EXISTS "Users can leave servers" ON public.server_members;
DROP POLICY IF EXISTS "Server owners can manage members" ON public.server_members;

-- Create optimized policy for viewing memberships
CREATE POLICY "Users can view their server memberships"
  ON public.server_members
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1
      FROM (SELECT auth.uid() AS uid) u
      WHERE (
        -- Users can view their own memberships
        user_id = u.uid
        OR
        -- Users can view members of servers they're in
        EXISTS (
          SELECT 1 FROM server_members sm
          WHERE sm.server_id = server_members.server_id
          AND sm.user_id = u.uid
        )
      )
    )
  );

-- Create optimized policy for joining servers
CREATE POLICY "Users can join servers with invite"
  ON public.server_members
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM (SELECT auth.uid() AS uid) u
      WHERE (
        -- User must be authenticated
        u.uid IS NOT NULL
        AND
        -- User must be joining as themselves
        user_id = u.uid
        AND
        -- User must have a valid invite or the server must be public
        (
          EXISTS (
            SELECT 1 FROM server_invites si
            WHERE si.server_id = server_members.server_id
            AND (si.uses_left IS NULL OR si.uses_left > 0)
            AND (si.expires_at IS NULL OR si.expires_at > now())
          )
          OR
          EXISTS (
            SELECT 1 FROM servers s
            WHERE s.id = server_members.server_id
            AND s.is_public = true
          )
        )
      )
    )
  );

-- Create optimized policy for leaving servers
CREATE POLICY "Users can leave servers"
  ON public.server_members
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1
      FROM (SELECT auth.uid() AS uid) u
      WHERE (
        -- Users can leave any server they're in, except if they're the owner
        user_id = u.uid
        AND
        NOT EXISTS (
          SELECT 1 FROM servers s
          WHERE s.id = server_members.server_id
          AND s.owner_id = u.uid
        )
      )
    )
  );

-- Create optimized policy for server owners to manage members
CREATE POLICY "Server owners can manage members"
  ON public.server_members
  FOR ALL
  USING (
    EXISTS (
      SELECT 1
      FROM (SELECT auth.uid() AS uid) u
      JOIN servers s ON s.id = server_members.server_id
      WHERE s.owner_id = u.uid
    )
  );

-- Add performance indexes
CREATE INDEX IF NOT EXISTS idx_server_members_user_id 
  ON public.server_members(user_id);

CREATE INDEX IF NOT EXISTS idx_server_members_server_id 
  ON public.server_members(server_id);

CREATE INDEX IF NOT EXISTS idx_server_members_user_server 
  ON public.server_members(user_id, server_id);

CREATE INDEX IF NOT EXISTS idx_server_members_user_role 
  ON public.server_members(user_id, server_id, role);

-- Add comments explaining the optimization
COMMENT ON TABLE public.server_members IS 
  'Stores server membership information with optimized RLS policies to ensure proper access control';

COMMENT ON POLICY "Users can view their server memberships" ON public.server_members IS
  'Allows users to view their own memberships and members of servers they belong to with optimized auth.uid() evaluation';

COMMENT ON POLICY "Users can join servers with invite" ON public.server_members IS
  'Allows users to join servers with valid invites or if the server is public with optimized auth.uid() evaluation';

COMMENT ON POLICY "Users can leave servers" ON public.server_members IS
  'Allows users to leave servers they belong to, except server owners with optimized auth.uid() evaluation';

COMMENT ON POLICY "Server owners can manage members" ON public.server_members IS
  'Gives server owners full control over server membership with optimized auth.uid() evaluation';