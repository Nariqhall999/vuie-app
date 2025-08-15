/*
  # Add Group Invites System

  1. New Tables
    - `server_invites`
      - Stores invite codes for servers
      - Links invites to servers and creators
      - Tracks invite usage and expiration
  
  2. Security
    - Enable RLS on all tables
    - Add policies for creating and using invites
    - Protect server data
*/

-- Create server_invites table
CREATE TABLE public.server_invites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  server_id uuid REFERENCES public.servers ON DELETE CASCADE NOT NULL,
  created_by uuid REFERENCES auth.users NOT NULL,
  code text NOT NULL UNIQUE,
  uses_left int DEFAULT NULL, -- NULL means unlimited uses
  expires_at timestamptz DEFAULT NULL, -- NULL means never expires
  created_at timestamptz DEFAULT now(),
  CONSTRAINT valid_uses_left CHECK (uses_left IS NULL OR uses_left >= 0)
);

ALTER TABLE public.server_invites ENABLE ROW LEVEL SECURITY;

-- Create index for faster invite lookups
CREATE INDEX server_invites_code_idx ON public.server_invites (code);

-- Policies for server_invites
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

-- Function to join server with invite
CREATE OR REPLACE FUNCTION join_server_with_invite(invite_code text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  invite_record server_invites%ROWTYPE;
  server_id uuid;
BEGIN
  -- Check if user is authenticated
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'User must be authenticated to join server';
  END IF;

  -- Get and validate invite
  SELECT * INTO invite_record
  FROM server_invites
  WHERE code = invite_code
  AND (expires_at IS NULL OR expires_at > now())
  AND (uses_left IS NULL OR uses_left > 0)
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Invalid or expired invite code';
  END IF;

  -- Check if user is already a member
  IF EXISTS (
    SELECT 1 FROM server_members
    WHERE server_id = invite_record.server_id
    AND user_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'User is already a member of this server';
  END IF;

  -- Add user to server
  INSERT INTO server_members (server_id, user_id, role)
  VALUES (invite_record.server_id, auth.uid(), 'member');

  -- Update uses_left if it's not unlimited
  IF invite_record.uses_left IS NOT NULL THEN
    UPDATE server_invites
    SET uses_left = uses_left - 1
    WHERE id = invite_record.id;
  END IF;

  RETURN invite_record.server_id;
END;
$$;