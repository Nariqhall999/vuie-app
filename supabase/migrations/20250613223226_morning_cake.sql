/*
  # Fix infinite recursion in server_members RLS policies

  1. Problem
    - Current RLS policies on server_members table are causing infinite recursion
    - Policies are referencing server_members table within their own conditions
    - This creates circular dependencies when Supabase evaluates the policies

  2. Solution
    - Drop existing problematic policies
    - Create new, simplified policies that avoid self-referencing
    - Use direct user ID checks instead of complex joins that reference the same table

  3. Security
    - Maintain proper access control without circular references
    - Users can only see memberships they're part of
    - Server owners can manage their server memberships
*/

-- Drop existing problematic policies
DROP POLICY IF EXISTS "Authorized users can delete server members" ON server_members;
DROP POLICY IF EXISTS "Users can join servers with invite" ON server_members;
DROP POLICY IF EXISTS "Users can view server memberships" ON server_members;

-- Create new, non-recursive policies

-- SELECT policy: Users can view memberships for servers they belong to
CREATE POLICY "Users can view server memberships"
  ON server_members
  FOR SELECT
  TO public
  USING (
    auth.uid() IS NOT NULL AND (
      -- User can see their own memberships
      user_id = auth.uid()
      OR
      -- User can see memberships of servers they own
      server_id IN (
        SELECT id FROM servers WHERE owner_id = auth.uid()
      )
    )
  );

-- INSERT policy: Users can join servers (simplified)
CREATE POLICY "Users can join servers"
  ON server_members
  FOR INSERT
  TO public
  WITH CHECK (
    auth.uid() IS NOT NULL 
    AND user_id = auth.uid()
    AND (
      -- Can join public servers
      server_id IN (
        SELECT id FROM servers WHERE is_public = true
      )
      OR
      -- Can join servers with valid invites
      server_id IN (
        SELECT server_id FROM server_invites 
        WHERE (uses_left IS NULL OR uses_left > 0)
        AND (expires_at IS NULL OR expires_at > now())
      )
    )
  );

-- DELETE policy: Users can leave servers or owners can remove members
CREATE POLICY "Users can leave servers or be removed by owners"
  ON server_members
  FOR DELETE
  TO public
  USING (
    auth.uid() IS NOT NULL AND (
      -- Users can leave servers themselves
      user_id = auth.uid()
      OR
      -- Server owners can remove members
      server_id IN (
        SELECT id FROM servers WHERE owner_id = auth.uid()
      )
    )
  );

-- UPDATE policy: Only server owners can update member roles
CREATE POLICY "Server owners can update member roles"
  ON server_members
  FOR UPDATE
  TO public
  USING (
    auth.uid() IS NOT NULL 
    AND server_id IN (
      SELECT id FROM servers WHERE owner_id = auth.uid()
    )
  )
  WITH CHECK (
    auth.uid() IS NOT NULL 
    AND server_id IN (
      SELECT id FROM servers WHERE owner_id = auth.uid()
    )
  );