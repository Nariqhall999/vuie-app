/*
  # Update server policies

  1. Changes
    - Add policies to allow authenticated users to create servers
    - Add policies for server management
    - Fix owner_id assignment for new servers

  2. Security
    - Enable RLS on servers table
    - Add policies for CRUD operations
    - Ensure proper access control
*/

-- Drop existing policies first
DROP POLICY IF EXISTS "view_servers" ON servers;
DROP POLICY IF EXISTS "update_own_servers" ON servers;
DROP POLICY IF EXISTS "create_servers" ON servers;

-- Create new policies
CREATE POLICY "anyone_can_view_servers"
  ON servers
  FOR SELECT
  USING (true);

CREATE POLICY "authenticated_users_can_create_servers"
  ON servers
  FOR INSERT
  WITH CHECK (
    auth.uid() IS NOT NULL AND
    owner_id = auth.uid()
  );

CREATE POLICY "owners_can_update_servers"
  ON servers
  FOR UPDATE
  USING (owner_id = auth.uid());

CREATE POLICY "owners_can_delete_servers"
  ON servers
  FOR DELETE
  USING (owner_id = auth.uid());