/*
  # Fix Profile Audit Log RLS Policy

  1. Changes
    - Replace auth.uid() and auth.role() with SELECT versions
    - Optimize policy to avoid per-row re-evaluation
    - Maintain same security logic for users and admins
  
  2. Security
    - Users can view their own audit logs
    - Admins can view all audit logs
    - Improved performance with cached auth function calls
*/

-- Drop existing policy
DROP POLICY IF EXISTS "Users or admins can view audit logs" ON public.profile_audit_log;

-- Create optimized policy with SELECT versions of auth functions
CREATE POLICY "Users or admins can view audit logs"
  ON public.profile_audit_log
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1
      FROM (
        SELECT auth.uid() AS uid,
               auth.role() AS role,
               (current_setting('request.jwt.claims', true)::jsonb->>'role') AS jwt_role
      ) u
      WHERE (
        u.role = 'authenticated'
        AND (
          -- User can view their own audit logs
          profile_audit_log.profile_id = u.uid
          OR
          -- Admin users can view all audit logs
          u.jwt_role = 'admin'
        )
      )
    )
  );

-- Ensure indexes exist for optimal performance
CREATE INDEX IF NOT EXISTS idx_profile_audit_log_profile_id 
  ON public.profile_audit_log(profile_id);

CREATE INDEX IF NOT EXISTS idx_profile_audit_log_created_at 
  ON public.profile_audit_log(created_at DESC);

-- Add comment explaining the optimization
COMMENT ON POLICY "Users or admins can view audit logs" ON public.profile_audit_log IS
  'Optimized policy allowing users to view their own audit logs and admins to view all logs. Uses SELECT versions of auth functions to avoid per-row re-evaluation for better performance.';