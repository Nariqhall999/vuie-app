/*
  # Optimize Server Members RLS Policy

  1. Performance Optimization
    - Replace auth.uid() with (SELECT auth.uid()) to prevent re-evaluation per row
    - Maintain exact same security logic and access control

  2. Policy Changes
    - Update "Users can view server memberships" policy with optimized auth function calls
    - Ensure better query performance at scale
*/

-- Drop the existing policy
DROP POLICY IF EXISTS "Users can view server memberships" ON public.server_members;

-- Create the optimized policy
CREATE POLICY "Users can view server memberships"
  ON public.server_members
  FOR SELECT
  TO public
  USING (
    ((SELECT auth.uid()) IS NOT NULL) AND (
      (user_id = (SELECT auth.uid())) OR 
      (server_id IN (
        SELECT servers.id
        FROM servers
        WHERE (servers.owner_id = (SELECT auth.uid()))
      ))
    )
  );