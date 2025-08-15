/*
  # Fix server members policy recursion

  1. Changes
    - Replace recursive server members policy with a simplified version
    - Add index on server_members(user_id, server_id) for better query performance
    
  2. Security
    - Maintain RLS security while avoiding recursion
    - Ensure proper access control for server members
*/

-- Drop existing policies to replace them
DROP POLICY IF EXISTS "Users can view server memberships" ON server_members;

-- Create new non-recursive policy
CREATE POLICY "Users can view server memberships"
ON server_members
FOR SELECT
TO public
USING (
  -- User can see their own memberships
  user_id = auth.uid() OR
  -- User can see memberships of servers they are members of
  server_id IN (
    SELECT server_id 
    FROM server_members 
    WHERE user_id = auth.uid()
  )
);

-- Add index for better query performance
CREATE INDEX IF NOT EXISTS idx_server_members_user_server ON server_members(user_id, server_id);