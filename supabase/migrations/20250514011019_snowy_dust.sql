/*
  # Optimize Server Invites RLS Policy

  1. Changes
    - Drop existing policies
    - Create optimized policies that cache auth.uid()
    - Add proper indexes for performance
  
  2. Security
    - Maintain same security model
    - Improve query performance
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Server members can view invites" ON public.server_invites;
DROP POLICY IF EXISTS "Server owners and admins can create invites" ON public.server_invites;
DROP POLICY IF EXISTS "Server owners and admins can delete invites" ON public.server_invites;

-- Create optimized policy for viewing invites
CREATE POLICY "Server members can view invites"
  ON public.server_invites
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1
      FROM (SELECT auth.uid() AS uid) u
      JOIN server_members ON server_members.server_id = server_invites.server_id
      WHERE server_members.user_id = u.uid
    )
  );

-- Create optimized policy for creating invites
CREATE POLICY "Server owners and admins can create invites"
  ON public.server_invites
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM (SELECT auth.uid() AS uid) u
      JOIN server_members ON server_members.server_id = server_invites.server_id
      WHERE server_members.user_id = u.uid
      AND server_members.role IN ('owner', 'admin')
    )
  );

-- Create optimized policy for deleting invites
CREATE POLICY "Server owners and admins can delete invites"
  ON public.server_invites
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1
      FROM (SELECT auth.uid() AS uid) u
      JOIN server_members ON server_members.server_id = server_invites.server_id
      WHERE server_members.user_id = u.uid
      AND server_members.role IN ('owner', 'admin')
    )
  );

-- Add performance indexes
CREATE INDEX IF NOT EXISTS idx_server_invites_server_id 
  ON public.server_invites(server_id);

CREATE INDEX IF NOT EXISTS idx_server_invites_code 
  ON public.server_invites(code);

-- Add comments explaining the optimization
COMMENT ON TABLE public.server_invites IS 
  'Stores invite codes for servers with optimized RLS policies to ensure proper access control';

COMMENT ON POLICY "Server members can view invites" ON public.server_invites IS
  'Allows server members to view invites with optimized auth.uid() evaluation';

COMMENT ON POLICY "Server owners and admins can create invites" ON public.server_invites IS
  'Allows server owners and admins to create invites with optimized auth.uid() evaluation';

COMMENT ON POLICY "Server owners and admins can delete invites" ON public.server_invites IS
  'Allows server owners and admins to delete invites with optimized auth.uid() evaluation';