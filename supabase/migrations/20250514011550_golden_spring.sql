/*
  # Merge and Optimize Profile Audit Log RLS Policies

  1. Changes
    - Drop existing separate policies
    - Create single optimized policy
    - Maintain existing indexes
  
  2. Security
    - Keep same security model
    - Optimize auth function calls
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Admins can view all audit logs" ON public.profile_audit_log;
DROP POLICY IF EXISTS "Users can view their own audit logs" ON public.profile_audit_log;

-- Create optimized combined policy
CREATE POLICY "Users or admins can view audit logs"
  ON public.profile_audit_log
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1
      FROM (SELECT auth.uid() AS uid, auth.role() AS role) u
      WHERE (
        -- User can view their own logs
        profile_id = u.uid
        OR
        -- Admins can view all logs
        u.role = 'admin'
      )
    )
  );

-- Ensure indexes exist for performance
CREATE INDEX IF NOT EXISTS idx_profile_audit_log_profile_id 
  ON public.profile_audit_log(profile_id);

CREATE INDEX IF NOT EXISTS idx_profile_audit_log_created_at 
  ON public.profile_audit_log(created_at DESC);

-- Add comments explaining the optimization
COMMENT ON TABLE public.profile_audit_log IS 
  'Stores audit log entries for profile changes with optimized RLS policies';

COMMENT ON POLICY "Users or admins can view audit logs" ON public.profile_audit_log IS
  'Combined policy allowing users to view their own logs and admins to view all logs with optimized auth function evaluation';