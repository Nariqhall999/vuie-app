/*
  # Optimize Users Can Leave Servers RLS Policy

  1. Performance Optimization
    - Replace direct auth.uid() calls with (SELECT auth.uid()) subqueries
    - Prevents re-evaluation of auth functions on each row
    - Maintains exact same security logic

  2. Policy Logic
    - Users can leave servers (delete their own membership)
    - Server owners can remove any member from their servers
    - Only authenticated users can perform these actions
*/

-- Drop the existing policy
DROP POLICY IF EXISTS "Users can leave servers or be removed by owners" ON public.server_members;

-- Create the optimized policy
CREATE POLICY "Users can leave servers or be removed by owners"
  ON public.server_members
  FOR DELETE
  TO public
  USING (
    (( SELECT auth.uid() AS uid) IS NOT NULL) AND 
    (
      (user_id = ( SELECT auth.uid() AS uid)) OR 
      (server_id IN ( 
        SELECT servers.id
        FROM servers
        WHERE (servers.owner_id = ( SELECT auth.uid() AS uid))
      ))
    )
  );