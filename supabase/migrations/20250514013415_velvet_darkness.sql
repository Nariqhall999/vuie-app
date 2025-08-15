-- Create index for created_by foreign key
CREATE INDEX IF NOT EXISTS server_invites_created_by_idx ON public.server_invites(created_by);

-- Add comment explaining the index
COMMENT ON INDEX public.server_invites_created_by_idx IS
  'Index for efficient foreign key lookups and joins with users table';