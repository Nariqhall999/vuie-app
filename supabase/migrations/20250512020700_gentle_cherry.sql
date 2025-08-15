/*
  # Add Server Invite RLS Policies

  1. Changes
    - Add policies for viewing and managing server invites
    - Add performance indexes
    - Add proper constraints
  
  2. Security
    - Restrict invite access to server members
    - Allow creation only by server owners/admins
    - Enable secure invite management
*/

-- Drop existing policies if any
DROP POLICY IF EXISTS "Server members can view invites" ON public.server_invites;
DROP POLICY IF EXISTS "Server owners and admins can create invites" ON public.server_invites;
DROP POLICY IF EXISTS "Server owners and admins can delete invites" ON public.server_invites;

-- Create policy for viewing invites
CREATE POLICY "Server members can view invites"
  ON public.server_invites
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM server_members
      WHERE server_members.server_id = server_invites.server_id
      AND server_members.user_id = auth.uid()
    )
  );

-- Create policy for creating invites
CREATE POLICY "Server owners and admins can create invites"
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

-- Create policy for deleting invites
CREATE POLICY "Server owners and admins can delete invites"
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

-- Add performance indexes
CREATE INDEX IF NOT EXISTS idx_server_invites_server_id 
  ON public.server_invites(server_id);

CREATE INDEX IF NOT EXISTS idx_server_invites_code 
  ON public.server_invites(code);

-- Add comment explaining the table and policies
COMMENT ON TABLE public.server_invites IS 
  'Stores invite codes for servers with RLS policies to ensure proper access control';

-- Add comment explaining the security model
COMMENT ON POLICY "Server members can view invites" ON public.server_invites IS
  'Allows server members to view invites for their servers';

COMMENT ON POLICY "Server owners and admins can create invites" ON public.server_invites IS
  'Restricts invite creation to server owners and admins';

COMMENT ON POLICY "Server owners and admins can delete invites" ON public.server_invites IS
  'Allows server owners and admins to manage invites';