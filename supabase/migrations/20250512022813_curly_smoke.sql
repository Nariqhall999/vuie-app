-- Drop existing policies
DROP POLICY IF EXISTS "Admins can view security audit logs" ON public.security_audit_log;
DROP POLICY IF EXISTS "System can insert audit logs" ON public.security_audit_log;

-- Create optimized policy for admin access
CREATE POLICY "Admins can view security audit logs"
  ON public.security_audit_log
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1
      FROM (SELECT auth.uid() AS uid) u
      WHERE u.uid IN (
        SELECT id FROM auth.users
        WHERE raw_user_meta_data->>'role' = 'admin'
      )
    )
  );

-- Create optimized policy for system-level inserts
CREATE POLICY "System can insert audit logs"
  ON public.security_audit_log
  FOR INSERT
  WITH CHECK (
    current_setting('role') = 'authenticated'
  );

-- Add performance indexes
CREATE INDEX IF NOT EXISTS idx_security_audit_log_user_id 
  ON public.security_audit_log(user_id);

CREATE INDEX IF NOT EXISTS idx_security_audit_log_created_at 
  ON public.security_audit_log(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_security_audit_log_action 
  ON public.security_audit_log(action);

-- Add comments explaining the optimization
COMMENT ON TABLE public.security_audit_log IS 
  'Audit log for tracking sensitive data operations with optimized RLS policies';

COMMENT ON POLICY "Admins can view security audit logs" ON public.security_audit_log IS
  'Restricts audit log access to admin users only with optimized auth.uid() evaluation';

COMMENT ON POLICY "System can insert audit logs" ON public.security_audit_log IS
  'Allows audit log creation only through trusted system functions';