/*
  # Add Public Groups Support

  1. Changes
    - Add is_public column to servers table
    - Add index for faster public group queries
    - Update policies to allow viewing public groups
  
  2. Security
    - Maintain existing RLS policies
    - Add new policy for public group access
*/

-- Add is_public column to servers
ALTER TABLE public.servers
ADD COLUMN IF NOT EXISTS is_public boolean DEFAULT false;

-- Add index for faster public group queries
CREATE INDEX IF NOT EXISTS idx_servers_public 
ON public.servers(created_at DESC) 
WHERE is_public = true;

-- Update server policies to allow viewing public groups
CREATE POLICY "Anyone can view public servers"
  ON public.servers
  FOR SELECT
  USING (is_public = true);