-- ==============================================================================
-- SCRIPT: CREATE COURSE MATERIALS TABLE
-- PURPOSE: Create table for storing course links (slides, PDFs) uploaded to Cloudinary
--          and set up permissions for Public Read (website) and Admin Write.
-- ==============================================================================

-- 1. Create table
CREATE TABLE IF NOT EXISTS public.course_materials (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    category TEXT NOT NULL CHECK (category IN ('code', 'conduite', 'mecanique', 'securite', 'divers')),
    type TEXT NOT NULL CHECK (type IN ('pdf', 'slide', 'video', 'image')),
    url TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    created_by UUID REFERENCES public.users(id)
);

-- 2. Enable RLS
ALTER TABLE public.course_materials ENABLE ROW LEVEL SECURITY;

-- 3. Policies

-- A. PUBLIC READ (Website)
-- Allow anyone (anon) to read course materials
CREATE POLICY "Public read access for course materials"
ON public.course_materials FOR SELECT
TO anon, authenticated
USING (true);

-- B. ADMIN/SECRETARY WRITE (Dashboard)
-- Allow super_admin and secretary to insert/update/delete
CREATE POLICY "Staff write access for course materials"
ON public.course_materials FOR ALL
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.users 
        WHERE id = auth.uid() AND (role = 'super_admin' OR role = 'secretary')
    )
);

-- 4. Grant Permissions
GRANT SELECT ON public.course_materials TO anon;
GRANT ALL ON public.course_materials TO authenticated;
