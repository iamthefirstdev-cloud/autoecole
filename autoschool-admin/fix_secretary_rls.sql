-- Allow Secretaries to SELECT their own exams
CREATE POLICY "Secretary can view own exams" ON public.exams
FOR SELECT
USING (
  get_my_role() = 'secretary' 
  AND created_by = auth.uid()
);

-- Allow Secretaries to INSERT exams (automatically setting created_by to auth.uid() is handled by app or default, but policy checks it)
CREATE POLICY "Secretary can insert exams" ON public.exams
FOR INSERT
WITH CHECK (
  get_my_role() = 'secretary'
  AND created_by = auth.uid()
);

-- Allow Secretaries to UPDATE their own exams (e.g. status)
CREATE POLICY "Secretary can update own exams" ON public.exams
FOR UPDATE
USING (
  get_my_role() = 'secretary'
  AND created_by = auth.uid()
);

-- Allow Secretaries to view Students they enrolled
CREATE POLICY "Secretary can view own students" ON public.students
FOR SELECT
USING (
  get_my_role() = 'secretary'
  AND enrolled_by = auth.uid()
);

-- Allow Secretaries to insert Students
CREATE POLICY "Secretary can insert students" ON public.students
FOR INSERT
WITH CHECK (
  get_my_role() = 'secretary'
  AND enrolled_by = auth.uid()
);

-- Allow Secretaries to update Students they enrolled
CREATE POLICY "Secretary can update own students" ON public.students
FOR UPDATE
USING (
  get_my_role() = 'secretary'
  AND enrolled_by = auth.uid()
);
