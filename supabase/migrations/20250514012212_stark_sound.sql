/*
  # Drop Duplicate Security Audit Log Created At Index

  1. Changes
    - Drop duplicate created_at index
    - Add comment to remaining index
  
  2. Security
    - Maintain existing functionality
    - Keep preferred index
*/

-- Drop the duplicate index
DROP INDEX IF EXISTS public.idx_audit_log_created_at;

-- Add comment explaining the remaining index
COMMENT ON INDEX public.idx_security_audit_log_created_at IS
  'Index for efficient filtering and sorting of audit log entries by creation date';