/*
  # Discord-like Chat System Schema

  1. New Tables
    - `servers`
      - `id` (uuid, primary key)
      - `name` (text)
      - `icon` (text)
      - `owner_id` (uuid, references auth.users)
      - `created_at` (timestamp)
    
    - `channels`
      - `id` (uuid, primary key)
      - `server_id` (uuid, references servers)
      - `name` (text)
      - `type` (text)
      - `description` (text)
      - `created_at` (timestamp)
    
    - `messages`
      - `id` (uuid, primary key)
      - `channel_id` (uuid, references channels)
      - `user_id` (uuid, references auth.users)
      - `content` (text)
      - `created_at` (timestamp)
    
    - `server_members`
      - `server_id` (uuid, references servers)
      - `user_id` (uuid, references auth.users)
      - `role` (text)
      - `joined_at` (timestamp)

  2. Security
    - Enable RLS on all tables
    - Add policies for server members to read/write
    - Add policies for server owners
*/

-- Create servers table
CREATE TABLE IF NOT EXISTS servers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  icon text,
  owner_id uuid REFERENCES auth.users NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE servers ENABLE ROW LEVEL SECURITY;

-- Create channels table
CREATE TABLE IF NOT EXISTS channels (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  server_id uuid REFERENCES servers ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  type text NOT NULL CHECK (type IN ('text', 'voice')),
  description text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE channels ENABLE ROW LEVEL SECURITY;

-- Create messages table
CREATE TABLE IF NOT EXISTS messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  channel_id uuid REFERENCES channels ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES auth.users NOT NULL,
  content text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- Create server_members table
CREATE TABLE IF NOT EXISTS server_members (
  server_id uuid REFERENCES servers ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'member' CHECK (role IN ('owner', 'admin', 'member')),
  joined_at timestamptz DEFAULT now(),
  PRIMARY KEY (server_id, user_id)
);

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

-- Server members policies
CREATE POLICY "Server members can view other members"
  ON server_members
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM server_members sm
      WHERE sm.server_id = server_members.server_id
      AND sm.user_id = auth.uid()
    )
  );

CREATE POLICY "Server owners and admins can manage members"
  ON server_members
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM server_members sm
      WHERE sm.server_id = server_members.server_id
      AND sm.user_id = auth.uid()
      AND sm.role IN ('owner', 'admin')
    )
  );