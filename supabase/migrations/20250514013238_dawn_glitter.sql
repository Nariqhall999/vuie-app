-- Create index for user_id foreign key
CREATE INDEX IF NOT EXISTS messages_user_id_idx ON public.messages(user_id);

-- Add comment explaining the index
COMMENT ON INDEX public.messages_user_id_idx IS
  'Index for efficient foreign key lookups and joins with users table';