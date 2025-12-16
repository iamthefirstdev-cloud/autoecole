-- ============================================
-- FIX PERMISSIONS V2: Smarter User Sychronization
-- ============================================

-- 1. Create or replace the function that handles new user insertion
CREATE OR REPLACE FUNCTION public.handle_new_user() 
RETURNS TRIGGER AS $$
DECLARE
  v_role text;
  v_location text;
  v_full_name text;
BEGIN
  -- Extract role from metadata, default to 'secretary' if not found
  -- But for the VERY FIRST user, we might want super_admin? 
  -- Safest approach: Trust the metadata passed by the client (since only logged in admins create users usually)
  -- If no metadata role, check if it's the first user -> super_admin, else secretary
  
  v_role := NEW.raw_user_meta_data->>'role';
  v_location := NEW.raw_user_meta_data->>'location';
  v_full_name := NEW.raw_user_meta_data->>'full_name';
  
  -- Fallback for full_name
  IF v_full_name IS NULL THEN
    v_full_name := NEW.email;
  END IF;

  -- Fallback for role
  IF v_role IS NULL THEN
    -- Check if any users exist. If not, make this one super_admin
    IF NOT EXISTS (SELECT 1 FROM public.users) THEN
      v_role := 'super_admin';
    ELSE
      v_role := 'secretary';
    END IF;
  END IF;

  -- Insert into public.users
  INSERT INTO public.users (id, email, full_name, role, location)
  VALUES (
    NEW.id, 
    NEW.email, 
    v_full_name, 
    v_role,
    v_location
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Re-create the trigger to ensure it uses the updated function
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 3. Fix existing users with null location if possible (Optional, based on email assumption?)
-- UPDATE public.users SET location = 'ouaga' WHERE location IS NULL AND role = 'secretary';

-- 4. Grant permissions just in case
GRANT USAGE ON SCHEMA public TO service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
