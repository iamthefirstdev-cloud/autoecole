-- Function to update student amount_paid (SECURITY DEFINER to bypass RLS)
CREATE OR REPLACE FUNCTION public.update_student_amount_paid()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.students
  SET amount_paid = amount_paid + NEW.amount
  WHERE id = NEW.student_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Ensure Trigger exists
DROP TRIGGER IF EXISTS after_payment_insert ON public.payments;
CREATE TRIGGER after_payment_insert
  AFTER INSERT ON public.payments
  FOR EACH ROW
  EXECUTE FUNCTION public.update_student_amount_paid();

-- Grant permissions just in case
GRANT EXECUTE ON FUNCTION public.update_student_amount_paid() TO authenticated;
GRANT EXECUTE ON FUNCTION public.update_student_amount_paid() TO service_role;
