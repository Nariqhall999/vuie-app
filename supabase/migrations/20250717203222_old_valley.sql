/*
  # Optimize owners_can_delete_servers RLS Policy

  1. Performance Optimization
    - Replace direct auth.uid() calls with (SELECT auth.uid()) subqueries
    - Prevents per-row re-evaluation of authentication functions
    - Significantly improves query performance at scale

  2. Security
    - Maintains existing security model
    - Only server owners can delete their servers
    - Authenticated users only
*/

-- Drop the existing policy
DROP POLICY IF EXISTS "owners_can_delete_servers" ON public.servers;

-- Create the optimized policy with subquery for auth.uid()
CREATE POLICY "owners_can_delete_servers"
  ON public.servers
  FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = owner_id);