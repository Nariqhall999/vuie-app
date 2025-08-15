/*
  # Optimize Profile Audit Log RLS Policies

  1. Changes
    - Drop existing policies
    - Create optimized policies that cache auth.uid()
    - Add proper indexes for performance
  
  2. Security
    - Maintain same security model
    - Improve query performance
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view their own audit logs" ON public.profile_audit_log;
DROP POLICY IF EXISTS "Admins can view all audit logs" ON public.profile_audit_log;

-- Create optimized policy for users to view their own audit logs
CREATE POLICY "Users can view their own audit logs"
  ON public.profile_audit_log
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1
      FROM (SELECT auth.uid() AS uid) u
      WHERE u.uid = profile_id
    )
  );

-- Create optimized policy for admins to view all audit logs
CREATE POLICY "Admins can view all audit logs"
  ON public.profile_audit_log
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

-- Add performance indexes
CREATE INDEX IF NOT EXISTS idx_profile_audit_log_profile_id 
  ON public.profile_audit_log(profile_id);

CREATE INDEX IF NOT EXISTS idx_profile_audit_log_created_at 
  ON public.profile_audit_log(created_at DESC);

-- Add comment explaining the optimization
COMMENT ON TABLE public.profile_audit_log IS 
  'Stores audit log entries for profile changes with optimized RLS policies to protect sensitive data';

COMMENT ON POLICY "Users can view their own audit logs" ON public.profile_audit_log IS
  'Allows users to view their own audit logs with optimized auth.uid() evaluation';

COMMENT ON POLICY "Admins can view all audit logs" ON public.profile_audit_log IS
  'Allows admins to view all audit logs with optimized auth.uid() evaluation';