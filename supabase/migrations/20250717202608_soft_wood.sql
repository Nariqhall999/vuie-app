/*
  # Optimize Users Can Create Servers RLS Policy

  1. Performance Optimization
    - Replace direct auth.uid() calls with (SELECT auth.uid()) subqueries
    - Prevents re-evaluation of auth function on each row for better performance

  2. Security
    - Maintains existing logic: only authenticated users can create servers
    - Ensures user can only create servers where they are the owner
*/

-- Drop the existing policy
DROP POLICY IF EXISTS "users_can_create_servers" ON public.servers;

-- Recreate the policy with optimized auth function calls
CREATE POLICY "users_can_create_servers"
ON public.servers
FOR INSERT
WITH CHECK (
  (SELECT auth.uid()) IS NOT NULL
  AND (SELECT auth.uid()) = owner_id
);