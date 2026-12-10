CREATE TABLE public.portfolio_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind text NOT NULL CHECK (kind IN ('shares','utt','bonds','crypto','project','app','extension')),
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  link_url text,
  image_url text,
  sort_order int NOT NULL DEFAULT 0,
  published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.portfolio_items ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.portfolio_items TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.portfolio_items TO authenticated;
CREATE POLICY "anon reads published portfolio" ON public.portfolio_items FOR SELECT TO anon USING (published);
CREATE POLICY "users read published portfolio, admins all" ON public.portfolio_items FOR SELECT TO authenticated USING (published OR public.has_role((select auth.uid()), 'admin'));
CREATE POLICY "admins insert portfolio" ON public.portfolio_items FOR INSERT TO authenticated WITH CHECK (public.has_role((select auth.uid()), 'admin'));
CREATE POLICY "admins update portfolio" ON public.portfolio_items FOR UPDATE TO authenticated USING (public.has_role((select auth.uid()), 'admin')) WITH CHECK (public.has_role((select auth.uid()), 'admin'));
CREATE POLICY "admins delete portfolio" ON public.portfolio_items FOR DELETE TO authenticated USING (public.has_role((select auth.uid()), 'admin'));
INSERT INTO public.portfolio_items (kind, title, description, sort_order) VALUES
('shares','Hisa za makampuni ya DSE','Uwekezaji wa muda mrefu katika makampuni yaliyoorodheshwa Soko la Hisa la Dar es Salaam.',1),
('utt','UTT AMIS','Uwekezaji katika mifuko ya pamoja ya UTT AMIS.',2),
('bonds','Hatifungani za Serikali','Hatifungani za Benki Kuu ya Tanzania kwa mapato ya riba ya kudumu.',3),
('crypto','Sarafu za kidijitali','Sehemu ndogo ya uwekezaji katika crypto.',4),
('project','Kileleni','Jukwaa la kujifunza mtandaoni kwa Kiswahili.',5);