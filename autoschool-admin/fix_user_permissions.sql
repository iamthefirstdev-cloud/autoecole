-- ============================================
-- FIX USER PERMISSIONS (SYNC AUTH to PUBLIC)
-- ============================================

-- 1. Create a function to handle new user signup automatically
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.users (id, email, full_name, role)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name', 'super_admin');
  return new;
end;
$$ language plpgsql security definer;

-- 2. Trigger the function every time a user is created
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 3. SYNC EXISTING USERS (Use this to fix your current account)
-- This inserts all existing auth users into public.users if they don't exist
INSERT INTO public.users (id, email, full_name, role)
SELECT 
  id, 
  email, 
  COALESCE(raw_user_meta_data->>'full_name', 'Admin User'), 
  'super_admin'
FROM auth.users
ON CONFLICT (id) DO NOTHING;

-- 4. FORCE UPDATE ROLE for existing users (Optional, ensures you are super_admin)
UPDATE public.users 
SET role = 'super_admin' 
WHERE role IS NULL OR role != 'super_admin';
