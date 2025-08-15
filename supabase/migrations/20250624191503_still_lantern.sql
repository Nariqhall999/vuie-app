/*
  # Add Store Management Tables

  1. New Tables
    - `stores`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references profiles)
      - `name` (text)
      - `description` (text)
      - `logo_url` (text)
      - `banner_url` (text)
      - `categories` (text[])
      - `is_active` (boolean)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `products`
      - `id` (uuid, primary key)
      - `store_id` (uuid, references stores)
      - `name` (text)
      - `description` (text)
      - `price` (decimal)
      - `image_url` (text)
      - `category` (text)
      - `in_stock` (boolean)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on all tables
    - Add policies for store owners to manage their stores
    - Add policies for public to view active stores and products
*/

-- Create stores table
CREATE TABLE IF NOT EXISTS public.stores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES public.profiles ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  description text,
  logo_url text,
  banner_url text,
  categories text[] DEFAULT '{}',
  is_active boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.stores ENABLE ROW LEVEL SECURITY;

-- Create products table
CREATE TABLE IF NOT EXISTS public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id uuid REFERENCES public.stores ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  description text,
  price decimal(10,2) NOT NULL,
  image_url text,
  category text,
  in_stock boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- Store Policies
CREATE POLICY "Store owners can manage their stores"
  ON public.stores
  FOR ALL
  USING (
    EXISTS (
      SELECT 1
      FROM (SELECT auth.uid() AS uid) u
      WHERE u.uid = user_id
    )
  );

CREATE POLICY "Public can view active stores"
  ON public.stores
  FOR SELECT
  USING (is_active = true);

-- Product Policies
CREATE POLICY "Store owners can manage their products"
  ON public.products
  FOR ALL
  USING (
    EXISTS (
      SELECT 1
      FROM (SELECT auth.uid() AS uid) u
      JOIN public.stores ON stores.id = products.store_id
      WHERE stores.user_id = u.uid
    )
  );

CREATE POLICY "Public can view products from active stores"
  ON public.products
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1
      FROM public.stores
      WHERE stores.id = products.store_id
      AND stores.is_active = true
    )
  );

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_stores_user_id ON public.stores(user_id);
CREATE INDEX IF NOT EXISTS idx_stores_active ON public.stores(is_active) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_products_store_id ON public.products(store_id);
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category);

-- Add updated_at triggers
CREATE TRIGGER update_stores_updated_at
  BEFORE UPDATE ON public.stores
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Add comments
COMMENT ON TABLE public.stores IS 'Stores created by creators to sell their products';
COMMENT ON TABLE public.products IS 'Products available in creator stores';