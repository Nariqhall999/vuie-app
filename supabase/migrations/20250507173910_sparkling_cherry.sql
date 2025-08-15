/*
  # Add is_public column to servers table

  1. Changes
    - Add `is_public` boolean column to `servers` table with default value of false
    - Add index on `is_public` column for better query performance
    - Update RLS policies to allow public access to public servers

  2. Security
    - Maintain existing RLS policies
    - Add new policy for public access to public servers
*/

-- Add is_public column with default value false
ALTER TABLE servers 
ADD COLUMN IF NOT EXISTS is_public boolean DEFAULT false;

-- Create index for better performance when querying public servers
CREATE INDEX IF NOT EXISTS idx_servers_is_public 
ON servers(is_public) 
WHERE is_public = true;

-- Add policy to allow anyone to view public servers
CREATE POLICY "Anyone can view public servers"
ON servers
FOR SELECT
TO public
USING (is_public = true);