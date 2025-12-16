-- ============================================
-- PRESTIGE AUTO ÉCOLE - DATABASE SCHEMA
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- 1. USERS TABLE (extends Supabase Auth)
-- ============================================
CREATE TABLE public.users (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('super_admin', 'secretary')),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- 2. STUDENTS TABLE
-- ============================================
CREATE TABLE public.students (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  address TEXT,
  birth_date DATE,
  permit_type TEXT NOT NULL CHECK (permit_type IN ('poids_leger', 'permis_b', 'accelere')),
  enrollment_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  total_amount NUMERIC(10, 2) NOT NULL,
  amount_paid NUMERIC(10, 2) DEFAULT 0,
  amount_remaining NUMERIC(10, 2) GENERATED ALWAYS AS (total_amount - amount_paid) STORED,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'completed', 'suspended')),
  enrolled_by UUID REFERENCES public.users(id) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- 3. EXPENSES TABLE
-- ============================================
CREATE TABLE public.expenses (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  category TEXT NOT NULL CHECK (category IN ('fuel', 'maintenance', 'salary', 'rent', 'supplies', 'other')),
  description TEXT NOT NULL,
  amount NUMERIC(10, 2) NOT NULL,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  receipt_url TEXT,
  created_by UUID REFERENCES public.users(id) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- 4. EXAMS TABLE
-- ============================================
CREATE TABLE public.exams (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  student_id UUID REFERENCES public.students(id) ON DELETE CASCADE NOT NULL,
  exam_type TEXT NOT NULL CHECK (exam_type IN ('code', 'conduite')),
  scheduled_date TIMESTAMP WITH TIME ZONE NOT NULL,
  location TEXT NOT NULL,
  status TEXT DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'passed', 'failed', 'cancelled')),
  notes TEXT,
  created_by UUID REFERENCES public.users(id) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- 5. PAYMENTS TABLE
-- ============================================
CREATE TABLE public.payments (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  student_id UUID REFERENCES public.students(id) ON DELETE CASCADE NOT NULL,
  amount NUMERIC(10, 2) NOT NULL,
  payment_date DATE NOT NULL DEFAULT CURRENT_DATE,
  payment_method TEXT NOT NULL CHECK (payment_method IN ('cash', 'mobile_money', 'bank_transfer')),
  reference TEXT,
  received_by UUID REFERENCES public.users(id) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- 6. ACTIVITY LOGS TABLE
-- ============================================
CREATE TABLE public.activity_logs (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================
CREATE INDEX idx_students_enrolled_by ON public.students(enrolled_by);
CREATE INDEX idx_students_status ON public.students(status);
CREATE INDEX idx_students_permit_type ON public.students(permit_type);
CREATE INDEX idx_expenses_created_by ON public.expenses(created_by);
CREATE INDEX idx_expenses_date ON public.expenses(date);
CREATE INDEX idx_exams_student_id ON public.exams(student_id);
CREATE INDEX idx_exams_scheduled_date ON public.exams(scheduled_date);
CREATE INDEX idx_payments_student_id ON public.payments(student_id);
CREATE INDEX idx_payments_received_by ON public.payments(received_by);
CREATE INDEX idx_activity_logs_user_id ON public.activity_logs(user_id);

-- ============================================
-- TRIGGER: Update updated_at timestamp
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_students_updated_at BEFORE UPDATE ON public.students
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_exams_updated_at BEFORE UPDATE ON public.exams
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- TRIGGER: Update student amount_paid on payment
-- ============================================
CREATE OR REPLACE FUNCTION update_student_amount_paid()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.students
  SET amount_paid = amount_paid + NEW.amount
  WHERE id = NEW.student_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER after_payment_insert AFTER INSERT ON public.payments
  FOR EACH ROW EXECUTE FUNCTION update_student_amount_paid();

-- ============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================

-- Enable RLS on all tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

-- USERS POLICIES
CREATE POLICY "Users can view their own data" ON public.users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Super admin can view all users" ON public.users
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND role = 'super_admin'
    )
  );

CREATE POLICY "Super admin can insert users" ON public.users
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND role = 'super_admin'
    )
  );

CREATE POLICY "Super admin can update users" ON public.users
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND role = 'super_admin'
    )
  );

-- STUDENTS POLICIES
CREATE POLICY "Secretary can view own students" ON public.students
  FOR SELECT USING (enrolled_by = auth.uid());

CREATE POLICY "Super admin can view all students" ON public.students
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND role = 'super_admin'
    )
  );

CREATE POLICY "Secretary can insert students" ON public.students
  FOR INSERT WITH CHECK (enrolled_by = auth.uid());

CREATE POLICY "Secretary can update own students" ON public.students
  FOR UPDATE USING (enrolled_by = auth.uid());

-- EXPENSES POLICIES
CREATE POLICY "Secretary can view own expenses" ON public.expenses
  FOR SELECT USING (created_by = auth.uid());

CREATE POLICY "Super admin can view all expenses" ON public.expenses
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND role = 'super_admin'
    )
  );

CREATE POLICY "Secretary can insert expenses" ON public.expenses
  FOR INSERT WITH CHECK (created_by = auth.uid());

-- EXAMS POLICIES
CREATE POLICY "Secretary can view own exams" ON public.exams
  FOR SELECT USING (
    created_by = auth.uid() OR
    EXISTS (
      SELECT 1 FROM public.students 
      WHERE id = exams.student_id AND enrolled_by = auth.uid()
    )
  );

CREATE POLICY "Super admin can view all exams" ON public.exams
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND role = 'super_admin'
    )
  );

CREATE POLICY "Users can insert exams" ON public.exams
  FOR INSERT WITH CHECK (created_by = auth.uid());

CREATE POLICY "Users can update own exams" ON public.exams
  FOR UPDATE USING (created_by = auth.uid());

-- PAYMENTS POLICIES
CREATE POLICY "Secretary can view own payments" ON public.payments
  FOR SELECT USING (
    received_by = auth.uid() OR
    EXISTS (
      SELECT 1 FROM public.students 
      WHERE id = payments.student_id AND enrolled_by = auth.uid()
    )
  );

CREATE POLICY "Super admin can view all payments" ON public.payments
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND role = 'super_admin'
    )
  );

CREATE POLICY "Users can insert payments" ON public.payments
  FOR INSERT WITH CHECK (received_by = auth.uid());

-- ACTIVITY LOGS POLICIES
CREATE POLICY "Users can view own logs" ON public.activity_logs
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Super admin can view all logs" ON public.activity_logs
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND role = 'super_admin'
    )
  );

CREATE POLICY "Users can insert logs" ON public.activity_logs
  FOR INSERT WITH CHECK (user_id = auth.uid());

-- ============================================
-- SEED DATA (Optional - for testing)
-- ============================================

-- Insert a super admin user (you'll need to create this user in Supabase Auth first)
-- Replace 'YOUR_AUTH_USER_ID' with actual UUID from auth.users after creating the user
-- INSERT INTO public.users (id, email, full_name, role) 
-- VALUES ('YOUR_AUTH_USER_ID', 'admin@prestigeautoecole.bf', 'Super Admin', 'super_admin');

-- ============================================
-- VIEWS FOR ANALYTICS
-- ============================================

-- View: Students with unpaid balances
CREATE OR REPLACE VIEW unpaid_students AS
SELECT 
  s.*,
  u.full_name as enrolled_by_name
FROM public.students s
JOIN public.users u ON s.enrolled_by = u.id
WHERE s.amount_remaining > 0
ORDER BY s.amount_remaining DESC;

-- View: Monthly revenue summary
CREATE OR REPLACE VIEW monthly_revenue AS
SELECT 
  DATE_TRUNC('month', payment_date) as month,
  COUNT(*) as payment_count,
  SUM(amount) as total_revenue,
  u.full_name as received_by_name
FROM public.payments p
JOIN public.users u ON p.received_by = u.id
GROUP BY DATE_TRUNC('month', payment_date), u.full_name
ORDER BY month DESC;

-- View: Monthly expenses summary
CREATE OR REPLACE VIEW monthly_expenses AS
SELECT 
  DATE_TRUNC('month', date) as month,
  category,
  COUNT(*) as expense_count,
  SUM(amount) as total_amount,
  u.full_name as created_by_name
FROM public.expenses e
JOIN public.users u ON e.created_by = u.id
GROUP BY DATE_TRUNC('month', date), category, u.full_name
ORDER BY month DESC;

-- ============================================
-- FUNCTIONS
-- ============================================

-- Function: Get secretary statistics
CREATE OR REPLACE FUNCTION get_secretary_stats(secretary_id UUID)
RETURNS JSON AS $$
DECLARE
  result JSON;
BEGIN
  SELECT json_build_object(
    'total_students', COUNT(DISTINCT s.id),
    'total_revenue', COALESCE(SUM(p.amount), 0),
    'total_expenses', COALESCE((
      SELECT SUM(amount) FROM public.expenses WHERE created_by = secretary_id
    ), 0),
    'unpaid_count', COUNT(DISTINCT CASE WHEN s.amount_remaining > 0 THEN s.id END)
  ) INTO result
  FROM public.students s
  LEFT JOIN public.payments p ON s.id = p.student_id
  WHERE s.enrolled_by = secretary_id;
  
  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- GRANT PERMISSIONS
-- ============================================
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO authenticated;
