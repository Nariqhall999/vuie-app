/*
  # Fix Products Table RLS Policies

  1. Security Changes
    - Drop conflicting SELECT policies for products table
    - Create single consolidated SELECT policy that handles both public viewing and store owner management
    - Maintain existing INSERT, UPDATE, DELETE policies for store owners

  2. Policy Logic
    - Users can view products from active stores (public access)
    - Store owners can view all their products regardless of store status (management access)
    - Combines both use cases into one efficient policy
*/

-- Drop the existing conflicting SELECT policies
DROP POLICY IF EXISTS "Public can view products from active stores" ON public.products;
DROP POLICY IF EXISTS "Store owners can manage their products" ON public.products;

-- Create a single consolidated SELECT policy that handles both cases
CREATE POLICY "Users can view products" 
  ON public.products 
  FOR SELECT 
  TO public 
  USING (
    -- Public can view products from active stores
    (EXISTS (
      SELECT 1 
      FROM stores 
      WHERE stores.id = products.store_id 
        AND stores.is_active = true
    ))
    OR
    -- Store owners can view all their products (for management)
    (EXISTS (
      SELECT 1 
      FROM stores 
      WHERE stores.id = products.store_id 
        AND stores.user_id = (SELECT auth.uid())
    ))
  );

-- Keep the existing ALL policy for store owners (covers INSERT, UPDATE, DELETE)
-- This policy should already exist and doesn't conflict since it's for different actions