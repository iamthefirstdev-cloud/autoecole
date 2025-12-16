-- ============================================
-- FIX RLS RECURSION ISSUES
-- ============================================

-- 1. Create a secure function to check user role
-- This function runs with SECURITY DEFINER means it bypasses RLS
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS text AS $$
DECLARE
  v_role text;
BEGIN
  SELECT role INTO v_role FROM public.users WHERE id = auth.uid();
  RETURN v_role;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Drop existing problematic policies on users table
DROP POLICY IF EXISTS "Super admin can view all users" ON public.users;
DROP POLICY IF EXISTS "Super admin can insert users" ON public.users;
DROP POLICY IF EXISTS "Super admin can update users" ON public.users;

-- 3. Create new optimized policies using the function
CREATE POLICY "Super admin can view all users" ON public.users
  FOR SELECT USING (
    get_my_role() = 'super_admin'
  );

CREATE POLICY "Super admin can insert users" ON public.users
  FOR INSERT WITH CHECK (
    get_my_role() = 'super_admin'
  );

CREATE POLICY "Super admin can update users" ON public.users
  FOR UPDATE USING (
    get_my_role() = 'super_admin'
  );

-- 4. Update other tables policies to use the function for better performance
-- (Optional but recommended to prevent similar recursion if logic changes)

-- STUDENTS
DROP POLICY IF EXISTS "Super admin can view all students" ON public.students;
CREATE POLICY "Super admin can view all students" ON public.students
  FOR ALL USING (
    get_my_role() = 'super_admin'
  );

-- EXPENSES
DROP POLICY IF EXISTS "Super admin can view all expenses" ON public.expenses;
CREATE POLICY "Super admin can view all expenses" ON public.expenses
  FOR ALL USING (
    get_my_role() = 'super_admin'
  );

-- EXAMS
DROP POLICY IF EXISTS "Super admin can view all exams" ON public.exams;
CREATE POLICY "Super admin can view all exams" ON public.exams
  FOR ALL USING (
    get_my_role() = 'super_admin'
  );

-- PAYMENTS
DROP POLICY IF EXISTS "Super admin can view all payments" ON public.payments;
CREATE POLICY "Super admin can view all payments" ON public.payments
  FOR ALL USING (
    get_my_role() = 'super_admin'
  );

-- ACTIVITY LOGS
DROP POLICY IF EXISTS "Super admin can view all logs" ON public.activity_logs;
CREATE POLICY "Super admin can view all logs" ON public.activity_logs
  FOR SELECT USING (
    get_my_role() = 'super_admin'
  );
