-- Add edit_count column to expenses table to track number of edits
-- This allows implementing the rule "Secretaries can edit price only once"
ALTER TABLE public.expenses 
ADD COLUMN IF NOT EXISTS edit_count integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS updated_by uuid REFERENCES auth.users(id);

-- No RLS change needed yet, application logic will enforce the "once" rule first.
-- However, we ensure updated_by is tracked.
