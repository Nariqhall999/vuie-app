/*
  # Fix Server Policies

  1. Changes
    - Drop existing policies before recreating them
    - Ensure clean policy creation
  
  2. Security
    - Maintain same security model
    - Keep all necessary policies
*/

-- Drop existing policies first
DO $$ 
BEGIN
  -- Drop server policies
  DROP POLICY IF EXISTS "anyone_can_view_servers" ON public.servers;
  DROP POLICY IF EXISTS "authenticated_users_can_create_servers" ON public.servers;
  DROP POLICY IF EXISTS "owners_can_update_servers" ON public.servers;
  DROP POLICY IF EXISTS "owners_can_delete_servers" ON public.servers;
  
  -- Drop channel policies
  DROP POLICY IF EXISTS "view_channels" ON public.channels;
  DROP POLICY IF EXISTS "manage_channels" ON public.channels;
  
  -- Drop message policies
  DROP POLICY IF EXISTS "view_messages" ON public.messages;
  DROP POLICY IF EXISTS "send_messages" ON public.messages;
  DROP POLICY IF EXISTS "delete_own_messages" ON public.messages;
  
  -- Drop server member policies
  DROP POLICY IF EXISTS "view_members" ON public.server_members;
  DROP POLICY IF EXISTS "manage_members" ON public.server_members;
  
  -- Drop server invite policies
  DROP POLICY IF EXISTS "Server members can view invites" ON public.server_invites;
  DROP POLICY IF EXISTS "Server owners and admins can create invites" ON public.server_invites;
  DROP POLICY IF EXISTS "Server owners and admins can delete invites" ON public.server_invites;
END $$;

-- Create server policies
CREATE POLICY "anyone_can_view_servers"
  ON public.servers
  FOR SELECT
  USING (true);

CREATE POLICY "authenticated_users_can_create_servers"
  ON public.servers
  FOR INSERT
  WITH CHECK (
    auth.uid() IS NOT NULL AND
    owner_id = auth.uid()
  );

CREATE POLICY "owners_can_update_servers"
  ON public.servers
  FOR UPDATE
  USING (owner_id = auth.uid());

CREATE POLICY "owners_can_delete_servers"
  ON public.servers
  FOR DELETE
  USING (owner_id = auth.uid());

-- Create channel policies
CREATE POLICY "view_channels"
  ON public.channels
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM server_members
      WHERE server_members.server_id = channels.server_id
      AND server_members.user_id = auth.uid()
    )
  );

CREATE POLICY "manage_channels"
  ON public.channels
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM server_members
      WHERE server_members.server_id = channels.server_id
      AND server_members.user_id = auth.uid()
      AND server_members.role IN ('owner', 'admin')
    )
  );

-- Create message policies
CREATE POLICY "view_messages"
  ON public.messages
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM channels
      JOIN server_members ON server_members.server_id = channels.server_id
      WHERE channels.id = messages.channel_id
      AND server_members.user_id = auth.uid()
    )
  );

CREATE POLICY "send_messages"
  ON public.messages
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM channels
      JOIN server_members ON server_members.server_id = channels.server_id
      WHERE channels.id = messages.channel_id
      AND server_members.user_id = auth.uid()
    )
  );

CREATE POLICY "delete_own_messages"
  ON public.messages
  FOR DELETE
  USING (user_id = auth.uid());

-- Create server member policies
CREATE POLICY "view_members"
  ON public.server_members
  FOR SELECT
  USING (true);

CREATE POLICY "manage_members"
  ON public.server_members
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM servers
      WHERE servers.id = server_members.server_id
      AND servers.owner_id = auth.uid()
    )
  );

-- Create server invite policies
CREATE POLICY "Server members can view invites"
  ON public.server_invites
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM server_members
      WHERE server_members.server_id = server_invites.server_id
      AND server_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Server owners and admins can create invites"
  ON public.server_invites
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM server_members
      WHERE server_members.server_id = server_invites.server_id
      AND server_members.user_id = auth.uid()
      AND server_members.role IN ('owner', 'admin')
    )
  );

CREATE POLICY "Server owners and admins can delete invites"
  ON public.server_invites
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM server_members
      WHERE server_members.server_id = server_invites.server_id
      AND server_members.user_id = auth.uid()
      AND server_members.role IN ('owner', 'admin')
    )
  );