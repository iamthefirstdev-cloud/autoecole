-- Add new columns to packages table for dynamic pricing UI
ALTER TABLE public.packages 
ADD COLUMN IF NOT EXISTS features jsonb DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS is_popular boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS promo_text text,
ADD COLUMN IF NOT EXISTS button_text text DEFAULT 'Commencer',
ADD COLUMN IF NOT EXISTS display_order integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS old_price numeric;

-- Enable RLS
ALTER TABLE public.packages ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any to avoid conflicts
DROP POLICY IF EXISTS "Public read access" ON public.packages;
DROP POLICY IF EXISTS "Admin full access" ON public.packages;

-- Policy 1: Public Read Access (Everyone can see active packages)
CREATE POLICY "Public read access" 
ON public.packages FOR SELECT 
TO anon, authenticated 
USING (true);

-- Policy 2: Super Admin Full Access (Only super_admin can modify)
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
