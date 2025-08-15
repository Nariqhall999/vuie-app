/*
  # Fix Profile Creation RLS Policy

  1. Changes
    - Add policy to allow profile creation during signup
    - Keep existing policies for profile management
  
  2. Security
    - Enable RLS on profiles table
    - Allow profile creation for authenticated users
    - Maintain existing security for updates and reads
*/

-- Drop existing profile policies to avoid conflicts
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;

-- Create comprehensive profile policies
CREATE POLICY "Public profiles are viewable by everyone"
  ON public.profiles
  FOR SELECT
  USING (true);

CREATE POLICY "Users can create own profile"
  ON public.profiles
  FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles
  FOR UPDATE
  USING (auth.uid() = id);

-- Ensure RLS is enabled
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;