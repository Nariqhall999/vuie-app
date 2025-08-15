/*
  # Fix Servers RLS Infinite Recursion

  1. Problem
    - Infinite recursion detected in policy for relation "servers"
    - Caused by circular references in RLS policy logic
    - Policies referencing the same table they're protecting

  2. Solution
    - Drop all existing problematic policies
    - Create simple, non-recursive policies
    - Avoid self-referencing joins that cause loops
*/

-- Drop all existing policies on servers table
DROP POLICY IF EXISTS "servers_select_policy" ON public.servers;
DROP POLICY IF EXISTS "servers_insert_policy" ON public.servers;
DROP POLICY IF EXISTS "servers_update_policy" ON public.servers;
DROP POLICY IF EXISTS "servers_delete_policy" ON public.servers;
DROP POLICY IF EXISTS "owners_can_delete_servers" ON public.servers;
DROP POLICY IF EXISTS "owners_can_update_servers" ON public.servers;
DROP POLICY IF EXISTS "authenticated_users_can_view_servers" ON public.servers;
DROP POLICY IF EXISTS "owners_can_view_own_servers" ON public.servers;
DROP POLICY IF EXISTS "users_can_view_public_servers" ON public.servers;

-- Create simple, non-recursive SELECT policy
CREATE POLICY "servers_select_policy" ON public.servers
  FOR SELECT
  TO authenticated
  USING (
    -- Users can see servers they own
    ((SELECT auth.uid()) = owner_id)
    OR
    -- Users can see public servers
    (is_public = true)
    OR
    -- Users can see servers they're members of
    (EXISTS (
      SELECT 1 FROM server_members sm
      WHERE sm.server_id = servers.id 
      AND sm.user_id = (SELECT auth.uid())
    ))
  );

-- Create simple INSERT policy
CREATE POLICY "servers_insert_policy" ON public.servers
  FOR INSERT
  TO authenticated
  WITH CHECK (
    ((SELECT auth.uid()) IS NOT NULL) 
    AND 
    ((SELECT auth.uid()) = owner_id)
  );

-- Create simple UPDATE policy
CREATE POLICY "servers_update_policy" ON public.servers
  FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = owner_id)
  WITH CHECK ((SELECT auth.uid()) = owner_id);

-- Create simple DELETE policy
CREATE POLICY "servers_delete_policy" ON public.servers
  FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = owner_id);