-- ==============================================================================
-- FINAL FIX FOR EXAMS TABLE RLS POLICIES
-- This script completely resets policies for the 'exams' table to ensure
-- that Super Admins can do EVERYTHING and Secretaries can manage their own exams.
-- ==============================================================================

-- 1. Ensure RLS is enabled
ALTER TABLE public.exams ENABLE ROW LEVEL SECURITY;

-- 2. Drop ALL existing policies to avoid conflicts
-- We use a DO block to loop through and drop them to be sure
DO $$ 
DECLARE 
    pol record; 
BEGIN 
    FOR pol IN SELECT policyname FROM pg_policies WHERE tablename = 'exams' 
    LOOP 
        EXECUTE 'DROP POLICY IF EXISTS "' || pol.policyname || '" ON public.exams'; 
    END LOOP; 
END $$;

-- 3. Create SUPER ADMIN Policy (Full Access)
-- Uses get_my_role() for performance if available, otherwise fallback logic could be used but let's assume get_my_role works.
-- If get_my_role does not exist, we recreate it here to be safe.
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS text AS $$
DECLARE
  v_role text;
BEGIN
  SELECT role INTO v_role FROM public.users WHERE id = auth.uid();
  RETURN v_role;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE POLICY "Super Admin Full Access" ON public.exams
FOR ALL
USING ( get_my_role() = 'super_admin' );

-- 4. Create SECRETARY Policy (View All their own or their student's exams)
CREATE POLICY "Secretary View Own/Student Exams" ON public.exams
FOR SELECT
USING (
  get_my_role() = 'secretary' 
  AND (
    created_by = auth.uid() 
    OR 
    EXISTS (SELECT 1 FROM public.students WHERE id = exams.student_id AND enrolled_by = auth.uid())
  )
);

-- 5. Create SECRETARY Insert Policy
CREATE POLICY "Secretary Insert Exams" ON public.exams
FOR INSERT
WITH CHECK (
  get_my_role() = 'secretary' 
  AND created_by = auth.uid()
);

-- 6. Create SECRETARY Update Policy (Allow status change)
CREATE POLICY "Secretary Update Own Exams" ON public.exams
FOR UPDATE
USING (
  get_my_role() = 'secretary' 
  AND created_by = auth.uid()
);

-- 7. Create SECRETARY Delete Policy (Optional, maybe only their own)
CREATE POLICY "Secretary Delete Own Exams" ON public.exams
FOR DELETE
USING (
  get_my_role() = 'secretary' 
  AND created_by = auth.uid()
);
