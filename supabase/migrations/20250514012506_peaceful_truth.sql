-- Drop the duplicate index
DROP INDEX IF EXISTS public.idx_server_invites_code;

-- Add comment explaining the remaining index
COMMENT ON INDEX public.server_invites_code_idx IS
  'Index for efficient lookups of server invites by invite code';