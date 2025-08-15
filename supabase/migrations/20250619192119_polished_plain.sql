/*
  # Fix infinite recursion in servers RLS policies

  1. Policy Updates
    - Remove recursive policy that causes infinite loop
    - Create simplified policies for servers table
    - Ensure proper access control without circular references

  2. Security
    - Users can view servers they are members of
    - Users can view public servers
    - Server owners can manage their servers
*/

-- Drop existing problematic policies
DROP POLICY IF EXISTS "members_can_view_servers" ON servers;
DROP POLICY IF EXISTS "can_insert_servers" ON servers;

-- Create new simplified policies without recursion
CREATE POLICY "users_can_view_joined_servers"
  ON servers
  FOR SELECT
  TO authenticated
  USING (
    -- User is a member of this server
    EXISTS (
      SELECT 1 FROM server_members 
      WHERE server_members.server_id = servers.id 
      AND server_members.user_id = auth.uid()
    )
    OR
    -- Server is public
    servers.is_public = true
  );

CREATE POLICY "users_can_create_servers"
  ON servers
  FOR INSERT
  TO authenticated
  WITH CHECK (
    -- User can only create servers where they are the owner
    auth.uid() = servers.owner_id
  );

CREATE POLICY "owners_can_update_servers"
  ON servers
  FOR UPDATE
  TO authenticated
  USING (
    -- Only server owner can update
    auth.uid() = servers.owner_id
  )
  WITH CHECK (
    -- Ensure owner doesn't change
    auth.uid() = servers.owner_id
  );

CREATE POLICY "owners_can_delete_servers"
  ON servers
  FOR DELETE
  TO authenticated
  USING (
    -- Only server owner can delete
    auth.uid() = servers.owner_id
  );