-- Fix Delete Permissions for Packages and Course Materials

-- 1. PACKAGES: Ensure Super Admin can DELETE
DROP POLICY IF EXISTS "Admin full access" ON public.packages;

CREATE POLICY "Admin full access" 
ON public.packages FOR ALL 
TO authenticated 
USING (
  EXISTS (
    SELECT 1 FROM public.users 
    WHERE id = auth.uid() 
    AND role = 'super_admin'
  )
);

-- 2. COURSE MATERIALS: Ensure Staff can DELETE
DROP POLICY IF EXISTS "Staff write access for course materials" ON public.course_materials;

CREATE POLICY "Staff write access for course materials"
ON public.course_materials FOR ALL
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.users 
        WHERE id = auth.uid() AND (role = 'super_admin' OR role = 'secretary')
    )
);

-- 3. Explicit Grants (Just in case)
GRANT ALL ON public.packages TO authenticated;
GRANT ALL ON public.course_materials TO authenticated;
