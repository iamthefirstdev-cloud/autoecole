-- Create a secure function to check admin status
-- "SECURITY DEFINER" means this function runs with the privileges of the creator (postgres/admin),
-- bypassing RLS on the 'users' table which might be blocking the check.
CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.users
        WHERE id = auth.uid()
        AND role = 'super_admin'
    );
END;
$$;

-- Drop existing restricted policy
DROP POLICY IF EXISTS "Super Admin full access" ON app_settings;

-- Create new policy using the secure function
CREATE POLICY "Super Admin full access" ON app_settings
    FOR ALL
    USING ( public.is_super_admin() )
    WITH CHECK ( public.is_super_admin() );

-- Ensure RLS is on
ALTER TABLE app_settings ENABLE ROW LEVEL SECURITY;

-- Grant permissions just in case
GRANT ALL ON app_settings TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_super_admin TO authenticated;
