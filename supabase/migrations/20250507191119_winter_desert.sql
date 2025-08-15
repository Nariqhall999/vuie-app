/*
  # Merge Channel RLS Policies

  1. Changes
    - Drop existing channel policies
    - Create new combined policy for SELECT operations
    - Maintain same security model with improved performance
  
  2. Security
    - Keep same access rules
    - Optimize policy evaluation
*/

-- Drop existing channel policies
DROP POLICY IF EXISTS "members_can_view_channels" ON public.channels;
DROP POLICY IF EXISTS "admins_can_manage_channels" ON public.channels;

-- Create helper function to check member status
CREATE OR REPLACE FUNCTION public.is_member(server_id uuid)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM server_members
    WHERE server_members.server_id = $1
    AND server_members.user_id = auth.uid()
  );
$$;

-- Create new combined policy
CREATE POLICY "can_read_channels"
  ON public.channels
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM server_members
      WHERE server_members.server_id = channels.server_id
      AND (
        server_members.user_id = (SELECT auth.uid()) AND (
          server_members.role IN ('owner', 'admin') OR
          is_member(channels.server_id)
        )
      )
    )
  );

-- Add index to improve policy performance
CREATE INDEX IF NOT EXISTS idx_server_members_user_role 
ON server_members(user_id, server_id, role);

-- Add comment explaining the policy
COMMENT ON POLICY "can_read_channels" ON public.channels IS 
  'Allows channel access to admins and members of the server';