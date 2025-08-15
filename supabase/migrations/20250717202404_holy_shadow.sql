/*
  # Optimize Server Owners Update Roles RLS Policy

  1. Performance Optimization
    - Replace direct auth.uid() calls with (SELECT auth.uid()) subqueries
    - Prevents re-evaluation of auth functions on each row
    - Improves query performance at scale

  2. Security
    - Maintains existing security logic
    - Only server owners can update member roles
    - Ensures proper authorization checks

  3. Changes
    - Updates both USING and WITH CHECK clauses for consistency
    - Preserves exact same access control behavior
*/

-- Drop the existing policy
DROP POLICY IF EXISTS "Server owners can update member roles" ON public.server_members;

-- Create the optimized policy
CREATE POLICY "Server owners can update member roles"
ON public.server_members
FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM servers
    WHERE servers.id = server_members.server_id
      AND servers.owner_id = (SELECT auth.uid())
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM servers
    WHERE servers.id = server_members.server_id
      AND servers.owner_id = (SELECT auth.uid())
  )
);