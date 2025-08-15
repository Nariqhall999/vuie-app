-- Drop the duplicate index
DROP INDEX IF EXISTS public.idx_audit_log_action;

-- Add comment explaining the remaining index
COMMENT ON INDEX public.idx_security_audit_log_action IS
  'Index for efficient filtering and sorting of audit log entries by action type';