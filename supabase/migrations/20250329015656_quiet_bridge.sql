/*
  # Enable Password Protection and Security Features

  1. Changes
    - Create password validation functions
    - Set up password policy enforcement
    - Add audit logging for password changes
  
  2. Security
    - Enforce strong password requirements
    - Log password changes
    - Protect sensitive data
*/

-- Create function to validate password strength
CREATE OR REPLACE FUNCTION auth.check_password_strength(password text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = auth
AS $$
BEGIN
  -- Check minimum length
  IF length(password) < 8 THEN
    RETURN false;
  END IF;

  -- Check for at least one uppercase letter
  IF password !~ '[A-Z]' THEN
    RETURN false;
  END IF;

  -- Check for at least one lowercase letter
  IF password !~ '[a-z]' THEN
    RETURN false;
  END IF;

  -- Check for at least one number
  IF password !~ '[0-9]' THEN
    RETURN false;
  END IF;

  -- Check for at least one special character
  IF password !~ '[!@#$%^&*(),.?":{}|<>]' THEN
    RETURN false;
  END IF;

  RETURN true;
END;
$$;

-- Create function to check for compromised passwords
CREATE OR REPLACE FUNCTION auth.is_password_compromised(password text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = auth
AS $$
BEGIN
  -- This is a placeholder function that will be replaced by the actual implementation
  -- The actual check against HaveIBeenPwned will be handled by Supabase Auth
  RETURN false;
END;
$$;

-- Create trigger function to enforce password policy
CREATE OR REPLACE FUNCTION auth.enforce_password_policy()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = auth
AS $$
BEGIN
  -- Check password strength
  IF NOT auth.check_password_strength(NEW.encrypted_password) THEN
    RAISE EXCEPTION 'Password must be at least 8 characters long and contain uppercase, lowercase, numbers, and special characters';
  END IF;

  RETURN NEW;
END;
$$;

-- Create trigger to enforce password policy
DROP TRIGGER IF EXISTS enforce_password_policy_trigger ON auth.users;
CREATE TRIGGER enforce_password_policy_trigger
  BEFORE INSERT OR UPDATE OF encrypted_password
  ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION auth.enforce_password_policy();

-- Add audit logging for password changes
CREATE TABLE IF NOT EXISTS auth.password_change_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id),
  changed_at timestamptz DEFAULT now(),
  ip_address text,
  user_agent text
);

-- Create function to log password changes
CREATE OR REPLACE FUNCTION auth.log_password_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = auth
AS $$
BEGIN
  IF NEW.encrypted_password != OLD.encrypted_password THEN
    INSERT INTO auth.password_change_log (
      user_id,
      ip_address,
      user_agent
    )
    VALUES (
      NEW.id,
      current_setting('request.headers', true)::json->>'x-forwarded-for',
      current_setting('request.headers', true)::json->>'user-agent'
    );
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create trigger for password change logging
DROP TRIGGER IF EXISTS log_password_change_trigger ON auth.users;
CREATE TRIGGER log_password_change_trigger
  AFTER UPDATE OF encrypted_password
  ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION auth.log_password_change();

-- Enable RLS on password change log
ALTER TABLE auth.password_change_log ENABLE ROW LEVEL SECURITY;

-- Add policy for password change log access
CREATE POLICY "Users can view their own password change logs"
  ON auth.password_change_log
  FOR SELECT
  USING (
    auth.uid() = user_id OR
    auth.uid() IN (
      SELECT id FROM auth.users
      WHERE raw_user_meta_data->>'role' = 'admin'
    )
  );

-- Create index for faster password change log queries
CREATE INDEX IF NOT EXISTS idx_password_change_log_user_id 
  ON auth.password_change_log(user_id);

-- Create index for faster password change log timestamp queries
CREATE INDEX IF NOT EXISTS idx_password_change_log_changed_at 
  ON auth.password_change_log(changed_at);

-- Add comment explaining password requirements
COMMENT ON FUNCTION auth.check_password_strength(text) IS 
  'Validates password strength requiring minimum 8 characters, uppercase, lowercase, numbers, and special characters';

-- Add comment explaining password change logging
COMMENT ON TABLE auth.password_change_log IS 
  'Audit log for tracking password changes with IP address and user agent information';