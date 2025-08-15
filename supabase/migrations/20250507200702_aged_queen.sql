/*
  # Merge Server INSERT Policies

  1. Changes
    - Drop existing INSERT policies
    - Create new optimized policy
    - Add performance index
  
  2. Security
    - Maintain existing security rules
    - Use auth.uid() instead of uid()
    - Optimize subqueries
*/

-- Drop existing server policies for INSERT
DROP POLICY IF EXISTS "owners_can_manage_servers" ON public.servers;
DROP POLICY IF EXISTS "users_can_create_servers" ON public.servers;

-- Create new optimized INSERT policy
CREATE POLICY "can_insert_servers"
  ON public.servers
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM (
        SELECT auth.uid() AS uid
      ) u
      WHERE (
        -- User is authenticated
        u.uid IS NOT NULL
        AND
        -- User is the owner
        owner_id = u.uid
      )
    )
  );

-- Add index for better performance
CREATE INDEX IF NOT EXISTS idx_servers_owner_id ON public.servers(owner_id);

-- Add comment explaining the policy
COMMENT ON POLICY "can_insert_servers" ON public.servers IS 
  'Allows server creation by authenticated users who are the owner';