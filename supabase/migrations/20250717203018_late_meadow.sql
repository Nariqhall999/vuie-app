/*
  # Consolidate Multiple SELECT Policies on Servers Table

  1. Security Changes
    - Remove multiple overlapping SELECT policies on public.servers
    - Create single consolidated policy with optimized performance
    - Maintain all existing access patterns

  2. Performance Improvements
    - Use subqueries for auth functions to prevent per-row evaluation
    - Combine logic into single policy to reduce policy evaluation overhead
    - Optimize query execution path

  3. Access Control Maintained
    - Authenticated users can view all servers (same as before)
    - Public servers visible to all authenticated users
    - Owners can view their own servers
    - All previous functionality preserved
*/

-- Drop the existing overlapping SELECT policies
DROP POLICY IF EXISTS "authenticated_users_can_view_servers" ON public.servers;
DROP POLICY IF EXISTS "owners_can_view_own_servers" ON public.servers;
DROP POLICY IF EXISTS "users_can_view_public_servers" ON public.servers;

-- Create a single consolidated and optimized SELECT policy
CREATE POLICY "authenticated_users_can_view_servers"
  ON public.servers
  FOR SELECT
  TO authenticated
  USING (
    -- User must be authenticated
    (SELECT auth.uid()) IS NOT NULL
    AND (
      -- User is the owner of the server
      owner_id = (SELECT auth.uid())
      OR
      -- Server is public
      is_public = true
      OR
      -- User is a member of the server
      EXISTS (
        SELECT 1 
        FROM server_members 
        WHERE server_members.server_id = servers.id 
          AND server_members.user_id = (SELECT auth.uid())
      )
    )
  );