/*
  # Add Profile Audit Log RLS Policies

  1. Changes
    - Add RLS policies for audit log access
    - Add performance indexes
    - Add proper comments
  
  2. Security
    - Allow users to view their own audit logs
    - Allow admins to view all audit logs
    - Protect sensitive audit data
*/

-- Drop existing policies if any
DROP POLICY IF EXISTS "Users can view their own audit logs" ON public.profile_audit_log;
DROP POLICY IF EXISTS "Admins can view all audit logs" ON public.profile_audit_log;

-- Create policy for users to view their own audit logs
CREATE POLICY "Users can view their own audit logs"
  ON public.profile_audit_log
  FOR SELECT
  USING (
    auth.uid() = profile_id
  );

-- Create policy for admins to view all audit logs
CREATE POLICY "Admins can view all audit logs"
  ON public.profile_audit_log
  FOR SELECT
  USING (
    auth.uid() IN (
      SELECT id FROM auth.users
      WHERE raw_user_meta_data->>'role' = 'admin'
    )
  );

-- Add performance indexes
CREATE INDEX IF NOT EXISTS idx_profile_audit_log_profile_id 
  ON public.profile_audit_log(profile_id);

CREATE INDEX IF NOT EXISTS idx_profile_audit_log_created_at 
  ON public.profile_audit_log(created_at DESC);

-- Add comment explaining the table and policies
COMMENT ON TABLE public.profile_audit_log IS 
  'Stores audit log entries for profile changes with RLS policies to protect sensitive data';