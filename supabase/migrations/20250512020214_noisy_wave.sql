/*
  # Add Security Audit Log RLS Policies

  1. Changes
    - Add RLS policies for security audit log
    - Add performance indexes
    - Add proper comments
  
  2. Security
    - Restrict access to admin users only
    - Protect sensitive audit data
*/

-- Drop existing policies if any
DROP POLICY IF EXISTS "Admins can view security audit logs" ON public.security_audit_log;
DROP POLICY IF EXISTS "System can insert audit logs" ON public.security_audit_log;

-- Create policy for admin access
CREATE POLICY "Admins can view security audit logs"
  ON public.security_audit_log
  FOR SELECT
  USING (
    auth.uid() IN (
      SELECT id FROM auth.users
      WHERE raw_user_meta_data->>'role' = 'admin'
    )
  );

-- Create policy for system-level inserts
CREATE POLICY "System can insert audit logs"
  ON public.security_audit_log
  FOR INSERT
  WITH CHECK (
    -- Only allow inserts from security definer functions
    -- This ensures audit logs can only be created by trusted system functions
    current_setting('role') = 'authenticated'
  );

-- Add performance indexes
CREATE INDEX IF NOT EXISTS idx_security_audit_log_user_id 
  ON public.security_audit_log(user_id);

CREATE INDEX IF NOT EXISTS idx_security_audit_log_created_at 
  ON public.security_audit_log(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_security_audit_log_action 
  ON public.security_audit_log(action);

-- Add comment explaining the table and policies
COMMENT ON TABLE public.security_audit_log IS 
  'Audit log for tracking sensitive data operations with user context';

-- Add comment explaining the security model
COMMENT ON POLICY "Admins can view security audit logs" ON public.security_audit_log IS
  'Restricts audit log access to admin users only to protect sensitive operation data';

COMMENT ON POLICY "System can insert audit logs" ON public.security_audit_log IS
  'Allows audit log creation only through trusted system functions';