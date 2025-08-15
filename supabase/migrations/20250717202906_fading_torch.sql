/*
  # Optimize owners_can_update_servers RLS Policy

  1. Performance Optimization
    - Replace direct auth.uid() calls with (SELECT auth.uid()) subqueries
    - Prevents per-row re-evaluation of auth functions
    - Significantly improves query performance at scale

  2. Security
    - Maintains exact same security logic
    - Only server owners can update their servers
    - Applies to both USING and WITH CHECK clauses
*/

-- Drop the existing policy
DROP POLICY IF EXISTS "owners_can_update_servers" ON public.servers;

-- Create the optimized policy
CREATE POLICY "owners_can_update_servers"
  ON public.servers
  FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = owner_id)
  WITH CHECK ((SELECT auth.uid()) = owner_id);