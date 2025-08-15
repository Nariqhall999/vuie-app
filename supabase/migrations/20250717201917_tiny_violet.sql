/*
  # Optimize Users Can Join Servers RLS Policy

  1. Performance Optimization
    - Replace direct auth.uid() calls with (SELECT auth.uid()) subqueries
    - This prevents re-evaluation of auth functions for each row
    - Significantly improves query performance at scale

  2. Policy Logic Maintained
    - Users can still join public servers
    - Users can still join servers with valid invites
    - All security constraints remain the same
*/

-- Drop the existing policy
DROP POLICY IF EXISTS "Users can join servers" ON public.server_members;

-- Create the optimized policy with subquery-wrapped auth functions
CREATE POLICY "Users can join servers"
  ON public.server_members
  FOR INSERT
  TO public
  WITH CHECK (
    ((SELECT auth.uid()) IS NOT NULL) 
    AND (user_id = (SELECT auth.uid())) 
    AND (
      (server_id IN ( 
        SELECT servers.id
        FROM servers
        WHERE (servers.is_public = true)
      )) 
      OR (server_id IN ( 
        SELECT server_invites.server_id
        FROM server_invites
        WHERE (
          ((server_invites.uses_left IS NULL) OR (server_invites.uses_left > 0)) 
          AND ((server_invites.expires_at IS NULL) OR (server_invites.expires_at > now()))
        )
      ))
    )
  );