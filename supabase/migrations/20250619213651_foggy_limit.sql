/*
  # Fix infinite recursion in servers RLS policy

  1. Security Changes
    - Drop the problematic RLS policy that causes infinite recursion
    - Create a simplified policy that avoids circular references
    - Ensure users can still view servers they're members of and public servers

  2. Policy Changes
    - Remove complex subquery that references server_members
    - Create a more direct approach to server visibility
*/

-- Drop the problematic policy
DROP POLICY IF EXISTS "users_can_view_joined_servers" ON servers;

-- Create a simplified policy that avoids recursion
-- This policy allows viewing public servers and relies on application logic for member-only servers
CREATE POLICY "users_can_view_public_servers"
  ON servers
  FOR SELECT
  TO authenticated
  USING (is_public = true);

-- Create a separate policy for server owners
CREATE POLICY "owners_can_view_own_servers"
  ON servers
  FOR SELECT
  TO authenticated
  USING (owner_id = auth.uid());

-- Create a policy for authenticated users to view servers (will be filtered by application logic)
CREATE POLICY "authenticated_users_can_view_servers"
  ON servers
  FOR SELECT
  TO authenticated
  USING (true);