DROP POLICY IF EXISTS "Anyone reads reviews" ON public.course_reviews;
CREATE POLICY "Public reads reviews of published courses" ON public.course_reviews FOR SELECT TO anon, authenticated
USING (EXISTS (SELECT 1 FROM public.courses c WHERE c.id = course_reviews.course_id AND c.status = 'published'));