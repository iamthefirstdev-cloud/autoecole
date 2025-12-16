-- ==============================================================================
-- SCRIPT: ENABLE PUBLIC SEARCH
-- PURPOSE: Grant access to 'anon' role (public website users) to search for students
--          and view exam results.
-- ==============================================================================

-- 1. Grant SELECT permissions to the anonymous web role
GRANT SELECT ON public.students TO anon;
GRANT SELECT ON public.exams TO anon;

-- 2. Create RLS Policy for STUDENTS Table
-- Allows the website to search for students by name or phone
DROP POLICY IF EXISTS "Public web read access for students" ON public.students;

CREATE POLICY "Public web read access for students"
ON public.students FOR SELECT
TO anon
USING (true);

-- 3. Create RLS Policy for EXAMS Table
-- Allows the website to fetch exam results for the found students
DROP POLICY IF EXISTS "Public web read access for exams" ON public.exams;

CREATE POLICY "Public web read access for exams"
ON public.exams FOR SELECT
TO anon
USING (true);

-- 4. Enable RLS on both tables (just in case it wasn't enabled, though it should be)
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exams ENABLE ROW LEVEL SECURITY;
