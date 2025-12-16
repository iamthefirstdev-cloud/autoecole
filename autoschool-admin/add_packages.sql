-- NEW PACKAGES (FORFAITS) TABLE
CREATE TABLE public.packages (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  amount NUMERIC(10, 2) NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.packages ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Everyone can view active packages" ON public.packages
  FOR SELECT USING (is_active = true);

CREATE POLICY "Super admin can manage packages" ON public.packages
  FOR ALL USING (
    get_my_role() = 'super_admin'
  );

-- Trigger for updated_at
CREATE TRIGGER update_packages_updated_at BEFORE UPDATE ON public.packages
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
