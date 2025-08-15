/*
  # Optimize Profile Audit Log RLS Policy

  1. Performance Optimization
    - Replace direct auth.uid(), auth.role(), and current_setting() calls with subqueries
    - Prevent per-row re-evaluation of authentication functions
    - Improve query performance at scale

  2. Security
    - Maintain existing access control logic
    - Users can view their own audit logs
    - Admins can view all audit logs
    - Preserve JWT role checking functionality

  3. Changes
    - Drop existing policy "Users or admins can view audit logs"
    - Create optimized replacement policy with subquery pattern
*/

-- Drop the existing policy
DROP POLICY IF EXISTS "Users or admins can view audit logs" ON public.profile_audit_log;

-- Create optimized policy with subqueries to prevent per-row re-evaluation
CREATE POLICY "Users or admins can view audit logs"
ON public.profile_audit_log
FOR SELECT
TO public
USING (
  EXISTS (
    SELECT 1
    FROM (
      SELECT 
        (SELECT auth.uid()) AS uid,
        (SELECT auth.role()) AS role,
        ((SELECT current_setting('request.jwt.claims', true))::jsonb ->> 'role') AS jwt_role
    ) u
    WHERE (
      u.role = 'authenticated'
      AND (
        profile_audit_log.profile_id = u.uid
        OR u.jwt_role = 'admin'
      )
    )
  )
);