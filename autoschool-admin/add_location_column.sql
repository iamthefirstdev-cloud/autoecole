-- Add location column to public.users table
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS location TEXT;

-- Update the check constraint for role to be safe (already exists but good practice)
-- ALTER TABLE public.users DROP CONSTRAINT IF EXISTS users_role_check;
-- ALTER TABLE public.users ADD CONSTRAINT users_role_check CHECK (role IN ('super_admin', 'secretary'));
