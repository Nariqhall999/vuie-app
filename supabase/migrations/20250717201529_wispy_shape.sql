/*
  # Fix Stores Table RLS Policies

  1. Security
    - Remove conflicting SELECT policies on stores table
    - Create single consolidated policy for viewing stores
    - Maintain same access control logic with optimized performance

  2. Changes
    - Drop "Public can view active stores" policy
    - Drop "Store owners can manage their stores" SELECT policy  
    - Create new "Users can view stores" policy that handles both cases
    - Keep existing ALL policy for store owners (INSERT, UPDATE, DELETE)
*/

-- Drop the conflicting SELECT policies
DROP POLICY IF EXISTS "Public can view active stores" ON public.stores;
DROP POLICY IF EXISTS "Store owners can manage their stores" ON public.stores;

-- Create a single consolidated SELECT policy
CREATE POLICY "Users can view stores"
  ON public.stores
  FOR SELECT
  TO public
  USING (
    -- Public can view active stores OR store owners can view their own stores
    (is_active = true) OR 
    (EXISTS (
      SELECT 1 
      FROM (SELECT auth.uid() AS uid) u 
      WHERE u.uid = stores.user_id
    ))
  );