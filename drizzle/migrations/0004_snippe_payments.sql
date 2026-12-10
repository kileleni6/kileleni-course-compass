CREATE TABLE public.course_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  course_id uuid NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  reference text UNIQUE,
  amount_tzs integer NOT NULL CHECK (amount_tzs >= 500),
  phone text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','completed','failed','voided','expired')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX course_payments_user_idx ON public.course_payments(user_id);
ALTER TABLE public.course_payments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own or admin read payments" ON public.course_payments FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));
GRANT SELECT ON public.course_payments TO authenticated;
GRANT ALL ON public.course_payments TO service_role;