/*
  # Update server and channel policies

  1. Changes
    - Drop existing policies
    - Recreate tables and policies with proper permissions
    - Fix infinite recursion in server_members policies
  
  2. Security
    - Enable RLS on all tables
    - Add proper policies for servers, channels, messages, and members
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view servers they are members of" ON servers;
DROP POLICY IF EXISTS "Server owners can update their servers" ON servers;
DROP POLICY IF EXISTS "Authenticated users can create servers" ON servers;
DROP POLICY IF EXISTS "Server members can view channels" ON channels;
DROP POLICY IF EXISTS "Server owners and admins can manage channels" ON channels;
DROP POLICY IF EXISTS "Server members can view messages" ON messages;
DROP POLICY IF EXISTS "Server members can send messages" ON messages;
DROP POLICY IF EXISTS "Users can delete their own messages" ON messages;
DROP POLICY IF EXISTS "Server members can view other members" ON server_members;
DROP POLICY IF EXISTS "Server owners and admins can manage members" ON server_members;

-- Create or update tables
CREATE TABLE IF NOT EXISTS servers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  icon text,
  owner_id uuid REFERENCES auth.users NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS channels (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  server_id uuid REFERENCES servers ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  type text NOT NULL CHECK (type IN ('text', 'voice')),
  description text,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  channel_id uuid REFERENCES channels ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES auth.users NOT NULL,
  content text NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS server_members (
  server_id uuid REFERENCES servers ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'member' CHECK (role IN ('owner', 'admin', 'member')),
  joined_at timestamptz DEFAULT now(),
  PRIMARY KEY (server_id, user_id)
);

-- Enable RLS
ALTER TABLE servers ENABLE ROW LEVEL SECURITY;
ALTER TABLE channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE server_members ENABLE ROW LEVEL SECURITY;

-- Server policies
CREATE POLICY "Users can view servers they are members of"
  ON servers
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM server_members
      WHERE server_members.server_id = servers.id
      AND server_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Server owners can update their servers"
  ON servers
  FOR UPDATE
  USING (owner_id = auth.uid());

CREATE POLICY "Authenticated users can create servers"
  ON servers
  FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

-- Channel policies
CREATE POLICY "Server members can view channels"
  ON channels
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM server_members
      WHERE server_members.server_id = channels.server_id
      AND server_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Server owners and admins can manage channels"
  ON channels
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM server_members
      WHERE server_members.server_id = channels.server_id
      AND server_members.user_id = auth.uid()
      AND server_members.role IN ('owner', 'admin')
    )
  );

-- Message policies
CREATE POLICY "Server members can view messages"
  ON messages
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM channels
      JOIN server_members ON server_members.server_id = channels.server_id
      WHERE channels.id = messages.channel_id
      AND server_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Server members can send messages"
  ON messages
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM channels
      JOIN server_members ON server_members.server_id = channels.server_id
      WHERE channels.id = messages.channel_id
      AND server_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete their own messages"
  ON messages
  FOR DELETE
  USING (user_id = auth.uid());

-- Server members policies (Fixed to avoid recursion)
CREATE POLICY "Anyone can view server members"
  ON server_members
  FOR SELECT
  USING (true);

CREATE POLICY "Server owners can manage members"
  ON server_members
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM servers
      WHERE servers.id = server_members.server_id
      AND servers.owner_id = auth.uid()
    )
  );