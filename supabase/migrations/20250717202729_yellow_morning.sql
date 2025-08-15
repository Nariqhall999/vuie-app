/*
  # Fix update_updated_at_column Function Search Path

  1. Security Enhancement
    - Add `SET search_path = public` to the function definition
    - Prevents security risks related to mutable search_path
    - Ensures the function always operates in the public schema

  2. Function Update
    - Recreates the `update_updated_at_column` trigger function
    - Maintains existing functionality while improving security
    - Uses explicit schema qualification for better security
*/

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;