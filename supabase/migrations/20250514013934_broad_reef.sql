-- Drop existing policy
DROP POLICY IF EXISTS "Users or admins can view audit logs" ON public.profile_audit_log;

-- Create optimized policy with subqueries
CREATE POLICY "Users or admins can view audit logs"
  ON public.profile_audit_log
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1
      FROM (
        SELECT auth.uid() AS uid,
               auth.role() AS role,
               current_setting('request.jwt.claims', true)::jsonb->>'role' AS jwt_role
      ) u
      WHERE (
        u.role = 'authenticated'
        AND (
          profile_id = u.uid
          OR u.jwt_role = 'admin'
        )
      )
    )
  );

-- Ensure indexes exist for performance
CREATE INDEX IF NOT EXISTS idx_profile_audit_log_profile_id 
  ON public.profile_audit_log(profile_id);

CREATE INDEX IF NOT EXISTS idx_profile_audit_log_created_at 
  ON public.profile_audit_log(created_at DESC);

-- Add comment explaining the optimization
COMMENT ON POLICY "Users or admins can view audit logs" ON public.profile_audit_log IS
  'Allows users to view their own logs and admins to view all logs with optimized auth function and JWT claim evaluation';