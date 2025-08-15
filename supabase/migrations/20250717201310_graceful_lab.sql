/*
  # Fix Profile Audit Log RLS Policy

  1. Security Updates
    - Update RLS policy on `profile_audit_log` table to use optimized auth functions
    - Replace `auth.uid()` with `(SELECT auth.uid())` for better performance
    - Replace `auth.role()` with `(SELECT auth.role())` for better performance
    - This prevents re-evaluation of auth functions on each row

  2. Changes
    - Drop existing policy "Users or admins can view audit logs"
    - Create new optimized policy with same permissions but better performance
*/

-- Drop the existing policy
DROP POLICY IF EXISTS "Users or admins can view audit logs" ON public.profile_audit_log;

-- Create the optimized policy
CREATE POLICY "Users or admins can view audit logs"
  ON public.profile_audit_log
  FOR SELECT
  TO public
  USING (
    EXISTS (
      SELECT 1
      FROM (
        SELECT (SELECT auth.uid()) AS uid,
               (SELECT auth.role()) AS role,
               ((current_setting('request.jwt.claims'::text, true))::jsonb ->> 'role'::text) AS jwt_role
      ) u
      WHERE (
        (u.role = 'authenticated'::text) AND 
        (
          (profile_audit_log.profile_id = u.uid) OR 
          (u.jwt_role = 'admin'::text)
        )
      )
    )
  );