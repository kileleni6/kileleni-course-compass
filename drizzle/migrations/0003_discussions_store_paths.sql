CREATE TABLE public.comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  target_type text NOT NULL CHECK (target_type IN ('lesson','post')),
  target_id uuid NOT NULL,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  author_name text NOT NULL DEFAULT 'Learner',
  body text NOT NULL CHECK (char_length(body) BETWEEN 1 AND 3000),
  status text NOT NULL DEFAULT 'visible' CHECK (status IN ('visible','hidden')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX comments_target_idx ON public.comments(target_type, target_id, created_at);
GRANT SELECT ON public.comments TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.comments TO authenticated;
GRANT ALL ON public.comments TO service_role;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public reads visible article comments" ON public.comments FOR SELECT TO anon, authenticated
  USING (status = 'visible' AND target_type = 'post' AND EXISTS (SELECT 1 FROM public.blog_posts b WHERE b.id = target_id AND b.status = 'published' AND b.published_at <= now()));
CREATE POLICY "Enrolled read visible lesson comments" ON public.comments FOR SELECT TO authenticated
  USING (status = 'visible' AND target_type = 'lesson' AND EXISTS (SELECT 1 FROM public.lessons l JOIN public.enrollments e ON e.course_id = l.course_id WHERE l.id = target_id AND e.user_id = auth.uid()));
CREATE POLICY "Members post comments" ON public.comments FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() AND status = 'visible' AND (
    (target_type = 'post' AND EXISTS (SELECT 1 FROM public.blog_posts b WHERE b.id = target_id AND b.status = 'published' AND b.published_at <= now()))
    OR (target_type = 'lesson' AND EXISTS (SELECT 1 FROM public.lessons l JOIN public.enrollments e ON e.course_id = l.course_id WHERE l.id = target_id AND e.user_id = auth.uid()))));
CREATE POLICY "Authors delete own comments" ON public.comments FOR DELETE TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Admins moderate comments" ON public.comments FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  kind text NOT NULL DEFAULT 'download' CHECK (kind IN ('download','bundle')),
  price_cents integer NOT NULL DEFAULT 0 CHECK (price_cents >= 0),
  image_key text NOT NULL DEFAULT 'design',
  course_ids uuid[] NOT NULL DEFAULT '{}',
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published')),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.products TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.products TO authenticated;
GRANT ALL ON public.products TO service_role;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public reads published products" ON public.products FOR SELECT TO anon, authenticated USING (status = 'published');
CREATE POLICY "Admins manage products" ON public.products FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.product_files (
  product_id uuid PRIMARY KEY REFERENCES public.products(id) ON DELETE CASCADE,
  file_url text NOT NULL
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.product_files TO authenticated;
GRANT ALL ON public.product_files TO service_role;
ALTER TABLE public.product_files ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage product files" ON public.product_files FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.product_purchases (
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, product_id)
);
GRANT SELECT ON public.product_purchases TO authenticated;
GRANT ALL ON public.product_purchases TO service_role;
ALTER TABLE public.product_purchases ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own purchases" ON public.product_purchases FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.coupons (
  code text PRIMARY KEY CHECK (code = upper(code)),
  percent_off integer NOT NULL CHECK (percent_off BETWEEN 1 AND 100),
  active boolean NOT NULL DEFAULT true,
  expires_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.coupons TO authenticated;
GRANT ALL ON public.coupons TO service_role;
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage coupons" ON public.coupons FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.learning_paths (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  course_ids uuid[] NOT NULL DEFAULT '{}',
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published')),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.learning_paths TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.learning_paths TO authenticated;
GRANT ALL ON public.learning_paths TO service_role;
ALTER TABLE public.learning_paths ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public reads published paths" ON public.learning_paths FOR SELECT TO anon, authenticated USING (status = 'published');
CREATE POLICY "Admins manage paths" ON public.learning_paths FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE OR REPLACE FUNCTION public.claim_free_product(_product_id uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE p public.products; c uuid;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'sign in required'; END IF;
  SELECT * INTO p FROM public.products WHERE id = _product_id AND status = 'published' AND price_cents = 0;
  IF NOT FOUND THEN RAISE EXCEPTION 'only free published products can be claimed'; END IF;
  INSERT INTO public.product_purchases(user_id, product_id) VALUES (auth.uid(), p.id) ON CONFLICT DO NOTHING;
  IF p.kind = 'bundle' THEN
    FOREACH c IN ARRAY p.course_ids LOOP
      INSERT INTO public.enrollments(user_id, course_id)
      SELECT auth.uid(), c WHERE EXISTS (SELECT 1 FROM public.courses WHERE id = c AND status = 'published')
      ON CONFLICT DO NOTHING;
    END LOOP;
  END IF;
END $$;
REVOKE EXECUTE ON FUNCTION public.claim_free_product(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.claim_free_product(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.get_product_download(_product_id uuid) RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT f.file_url FROM public.product_files f
  WHERE f.product_id = _product_id AND auth.uid() IS NOT NULL
    AND (EXISTS (SELECT 1 FROM public.product_purchases pp WHERE pp.product_id = _product_id AND pp.user_id = auth.uid())
         OR public.has_role(auth.uid(), 'admin'))
$$;
REVOKE EXECUTE ON FUNCTION public.get_product_download(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.get_product_download(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.check_coupon(_code text) RETURNS integer
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT percent_off FROM public.coupons WHERE code = upper(trim(_code)) AND active AND (expires_at IS NULL OR expires_at > now())
$$;
REVOKE EXECUTE ON FUNCTION public.check_coupon(text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.check_coupon(text) TO authenticated;

INSERT INTO public.products(slug, title, description, kind, price_cents, image_key, status)
VALUES ('study-planner', 'Kileleni Study Planner', 'A printable weekly planner to set goals, schedule lessons and track your learning streak.', 'download', 0, 'business', 'published');
INSERT INTO public.product_files(product_id, file_url) SELECT id, '/downloads/kileleni-study-planner.txt' FROM public.products WHERE slug = 'study-planner';
INSERT INTO public.products(slug, title, description, kind, price_cents, image_key, status, course_ids)
SELECT 'starter-bundle', 'Starter Learning Bundle', 'Every free starter course in one bundle. Claim once and you are enrolled in all of them.', 'bundle', 0, 'code', 'published', coalesce(array_agg(id), '{}')
FROM public.courses WHERE status = 'published' AND price_cents = 0;
INSERT INTO public.coupons(code, percent_off) VALUES ('WELCOME10', 10);
INSERT INTO public.learning_paths(slug, title, description, status, course_ids)
SELECT 'creative-career-starter', 'Creative career starter', 'A guided route through Kileleni courses, from first steps to confident skills.', 'published', coalesce(array_agg(id ORDER BY created_at), '{}')
FROM public.courses WHERE status = 'published';