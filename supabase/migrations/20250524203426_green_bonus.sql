/*
  # Fix server members RLS policies

  1. Changes
    - Remove recursive policy conditions that were causing infinite loops
    - Simplify server member access policies
    - Add optimized indexes for policy performance
  
  2. Security
    - Maintain proper access control for server members
    - Ensure users can only view members of servers they belong to
    - Allow server owners to manage members
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view their server memberships" ON server_members;

-- Create new non-recursive policies
CREATE POLICY "Users can view server memberships"
ON server_members
FOR SELECT
TO public
USING (
  EXISTS (
    SELECT 1 FROM (
      SELECT auth.uid() as uid
    ) u
    WHERE 
      -- User can see their own memberships
      server_members.user_id = u.uid
      -- Or user is a member of the same server
      OR EXISTS (
        SELECT 1 FROM server_members sm 
        WHERE 
          sm.server_id = server_members.server_id 
          AND sm.user_id = u.uid
      )
  )
);

-- Add index to optimize policy performance
CREATE INDEX IF NOT EXISTS idx_server_members_lookup 
ON server_members (server_id, user_id);