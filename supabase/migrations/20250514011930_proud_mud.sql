-- Drop existing policies
DROP POLICY IF EXISTS "Server owners can manage members" ON public.server_members;
DROP POLICY IF EXISTS "Users can leave servers" ON public.server_members;

-- Create optimized combined policy for deletion
CREATE POLICY "Authorized users can delete server members"
  ON public.server_members
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1
      FROM (SELECT auth.uid() AS uid) u
      WHERE (
        -- Server owners can delete any member
        EXISTS (
          SELECT 1 FROM servers
          WHERE servers.id = server_members.server_id
          AND servers.owner_id = u.uid
        )
        OR
        -- Users can delete themselves (leave server)
        server_members.user_id = u.uid
      )
    )
  );

-- Add performance indexes
CREATE INDEX IF NOT EXISTS idx_server_members_user_id 
  ON public.server_members(user_id);

CREATE INDEX IF NOT EXISTS idx_server_members_server_id 
  ON public.server_members(server_id);

-- Add comment explaining the optimization
COMMENT ON POLICY "Authorized users can delete server members" ON public.server_members IS
  'Combined policy allowing server owners to remove members and users to leave servers with optimized auth.uid() evaluation';