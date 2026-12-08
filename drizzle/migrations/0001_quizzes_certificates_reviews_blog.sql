CREATE TABLE public.quizzes (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), course_id uuid NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE, title text NOT NULL, description text NOT NULL DEFAULT '', passing_score integer NOT NULL DEFAULT 70 CHECK(passing_score BETWEEN 0 AND 100), time_limit_minutes integer CHECK(time_limit_minutes>0), sort_order integer NOT NULL DEFAULT 0, created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT, INSERT, UPDATE, DELETE ON public.quizzes TO authenticated; GRANT ALL ON public.quizzes TO service_role;
ALTER TABLE public.quizzes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Enrolled or admin read quizzes" ON public.quizzes FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin') OR EXISTS(SELECT 1 FROM public.enrollments e WHERE e.course_id=quizzes.course_id AND e.user_id=auth.uid()));
CREATE POLICY "Admins manage quizzes" ON public.quizzes FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

CREATE TABLE public.quiz_questions (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), quiz_id uuid NOT NULL REFERENCES public.quizzes(id) ON DELETE CASCADE, kind text NOT NULL CHECK(kind IN ('single','multiple','true_false','short')), prompt text NOT NULL, options text[] NOT NULL DEFAULT '{}', correct_answers text[] NOT NULL DEFAULT '{}', explanation text NOT NULL DEFAULT '', sort_order integer NOT NULL DEFAULT 0);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.quiz_questions TO authenticated; GRANT ALL ON public.quiz_questions TO service_role;
ALTER TABLE public.quiz_questions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage questions" ON public.quiz_questions FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

CREATE TABLE public.quiz_attempts (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE, quiz_id uuid NOT NULL REFERENCES public.quizzes(id) ON DELETE CASCADE, score integer NOT NULL, passed boolean NOT NULL, answers jsonb NOT NULL DEFAULT '{}', created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.quiz_attempts TO authenticated; GRANT ALL ON public.quiz_attempts TO service_role;
ALTER TABLE public.quiz_attempts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own attempts" ON public.quiz_attempts FOR SELECT TO authenticated USING (user_id=auth.uid() OR public.has_role(auth.uid(),'admin'));

CREATE FUNCTION public.get_quiz_questions(_quiz_id uuid) RETURNS TABLE(id uuid, kind text, prompt text, options text[], sort_order integer) LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
  SELECT q.id,q.kind,q.prompt,q.options,q.sort_order FROM public.quiz_questions q JOIN public.quizzes z ON z.id=q.quiz_id
  WHERE q.quiz_id=_quiz_id AND (public.has_role(auth.uid(),'admin') OR EXISTS(SELECT 1 FROM public.enrollments e WHERE e.course_id=z.course_id AND e.user_id=auth.uid())) ORDER BY q.sort_order $$;

CREATE FUNCTION public.submit_quiz(_quiz_id uuid, _answers jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE z public.quizzes; q record; given text[]; ok boolean; total int:=0; right_count int:=0; pct int; results jsonb:='[]';
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in required'; END IF;
  SELECT * INTO z FROM public.quizzes WHERE id=_quiz_id;
  IF z.id IS NULL OR NOT EXISTS(SELECT 1 FROM public.enrollments WHERE course_id=z.course_id AND user_id=auth.uid()) THEN RAISE EXCEPTION 'Enroll first'; END IF;
  FOR q IN SELECT * FROM public.quiz_questions WHERE quiz_id=_quiz_id ORDER BY sort_order LOOP
    total:=total+1;
    given:=ARRAY(SELECT jsonb_array_elements_text(coalesce(_answers->(q.id::text),'[]'::jsonb)));
    IF q.kind='short' THEN ok:=EXISTS(SELECT 1 FROM unnest(q.correct_answers) c WHERE lower(trim(c))=lower(trim(coalesce(given[1],''))));
    ELSE ok:=(SELECT coalesce(array_agg(x ORDER BY x),'{}') FROM unnest(given) x)=(SELECT coalesce(array_agg(x ORDER BY x),'{}') FROM unnest(q.correct_answers) x); END IF;
    IF ok THEN right_count:=right_count+1; END IF;
    results:=results||jsonb_build_object('id',q.id,'correct',ok,'explanation',q.explanation,'answers',to_jsonb(q.correct_answers));
  END LOOP;
  pct:=CASE WHEN total=0 THEN 100 ELSE round(right_count*100.0/total) END;
  INSERT INTO public.quiz_attempts(user_id,quiz_id,score,passed,answers) VALUES(auth.uid(),_quiz_id,pct,pct>=z.passing_score,_answers);
  RETURN jsonb_build_object('score',pct,'passed',pct>=z.passing_score,'results',results);
END $$;

CREATE TABLE public.certificates (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), code text NOT NULL UNIQUE DEFAULT upper(substr(replace(gen_random_uuid()::text,'-',''),1,12)), user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE, course_id uuid NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE, student_name text NOT NULL, course_title text NOT NULL, instructor text NOT NULL, issued_at timestamptz NOT NULL DEFAULT now(), UNIQUE(user_id,course_id));
GRANT SELECT ON public.certificates TO authenticated; GRANT ALL ON public.certificates TO service_role;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own certificates" ON public.certificates FOR SELECT TO authenticated USING (user_id=auth.uid() OR public.has_role(auth.uid(),'admin'));

CREATE FUNCTION public.claim_certificate(_course_id uuid) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE c public.courses; learner text; result text;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in required'; END IF;
  IF NOT EXISTS(SELECT 1 FROM public.enrollments WHERE course_id=_course_id AND user_id=auth.uid()) THEN RAISE EXCEPTION 'Enroll first'; END IF;
  IF NOT EXISTS(SELECT 1 FROM public.lessons WHERE course_id=_course_id) OR EXISTS(SELECT 1 FROM public.lessons l WHERE l.course_id=_course_id AND NOT EXISTS(SELECT 1 FROM public.lesson_progress p WHERE p.lesson_id=l.id AND p.user_id=auth.uid() AND p.completed)) THEN RAISE EXCEPTION 'Complete every lesson first'; END IF;
  IF EXISTS(SELECT 1 FROM public.quizzes z WHERE z.course_id=_course_id AND NOT EXISTS(SELECT 1 FROM public.quiz_attempts a WHERE a.quiz_id=z.id AND a.user_id=auth.uid() AND a.passed)) THEN RAISE EXCEPTION 'Pass every quiz first'; END IF;
  SELECT * INTO c FROM public.courses WHERE id=_course_id;
  SELECT coalesce(nullif(display_name,''),'Kileleni learner') INTO learner FROM public.profiles WHERE id=auth.uid();
  INSERT INTO public.certificates(user_id,course_id,student_name,course_title,instructor) VALUES(auth.uid(),_course_id,learner,c.title,c.instructor) ON CONFLICT(user_id,course_id) DO NOTHING;
  SELECT certificates.code INTO result FROM public.certificates WHERE user_id=auth.uid() AND course_id=_course_id; RETURN result;
END $$;

CREATE FUNCTION public.verify_certificate(_code text) RETURNS TABLE(code text, student_name text, course_title text, instructor text, issued_at timestamptz) LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT c.code,c.student_name,c.course_title,c.instructor,c.issued_at FROM public.certificates c WHERE c.code=upper(trim(_code)) $$;
GRANT EXECUTE ON FUNCTION public.verify_certificate(text) TO anon, authenticated;

CREATE TABLE public.course_reviews (user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE, course_id uuid NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE, reviewer_name text NOT NULL DEFAULT 'Learner', rating integer NOT NULL CHECK(rating BETWEEN 1 AND 5), comment text NOT NULL DEFAULT '' CHECK(char_length(comment)<=2000), created_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(user_id,course_id));
GRANT SELECT ON public.course_reviews TO anon; GRANT SELECT, INSERT, UPDATE, DELETE ON public.course_reviews TO authenticated; GRANT ALL ON public.course_reviews TO service_role;
ALTER TABLE public.course_reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads reviews" ON public.course_reviews FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Enrolled students write own review" ON public.course_reviews FOR INSERT TO authenticated WITH CHECK (user_id=auth.uid() AND EXISTS(SELECT 1 FROM public.enrollments e WHERE e.course_id=course_reviews.course_id AND e.user_id=auth.uid()));
CREATE POLICY "Students update own review" ON public.course_reviews FOR UPDATE TO authenticated USING (user_id=auth.uid()) WITH CHECK (user_id=auth.uid());
CREATE POLICY "Own or admin delete review" ON public.course_reviews FOR DELETE TO authenticated USING (user_id=auth.uid() OR public.has_role(auth.uid(),'admin'));

CREATE TABLE public.blog_posts (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), slug text NOT NULL UNIQUE, title text NOT NULL, excerpt text NOT NULL DEFAULT '', content text NOT NULL DEFAULT '', category text NOT NULL DEFAULT 'Learning', tags text[] NOT NULL DEFAULT '{}', author text NOT NULL DEFAULT 'Kileleni Team', image_key text NOT NULL DEFAULT 'design', status text NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','published')), published_at timestamptz NOT NULL DEFAULT now(), seo_description text NOT NULL DEFAULT '', created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.blog_posts TO anon; GRANT SELECT, INSERT, UPDATE, DELETE ON public.blog_posts TO authenticated; GRANT ALL ON public.blog_posts TO service_role;
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public reads live posts" ON public.blog_posts FOR SELECT TO anon, authenticated USING (status='published' AND published_at<=now());
CREATE POLICY "Admins manage posts" ON public.blog_posts FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

CREATE TABLE public.newsletter_subscribers (email text PRIMARY KEY CHECK(email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'), created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.newsletter_subscribers TO authenticated; GRANT ALL ON public.newsletter_subscribers TO service_role;
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read subscribers" ON public.newsletter_subscribers FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE FUNCTION public.subscribe_newsletter(_email text) RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path=public AS $$ INSERT INTO public.newsletter_subscribers(email) VALUES(lower(trim(_email))) ON CONFLICT DO NOTHING $$;
GRANT EXECUTE ON FUNCTION public.subscribe_newsletter(text) TO anon, authenticated;

INSERT INTO public.blog_posts(slug,title,excerpt,content,category,tags,image_key,status,seo_description) VALUES
('how-to-learn-a-new-skill','How to learn a new skill in 30 minutes a day','Small, steady sessions beat weekend marathons. Here is a simple routine.',E'## Start small\nPick one lesson a day and finish it.\n\n## Write it down\nUse lesson notes to capture one idea you will use tomorrow.\n\n## Practise\nApply what you learned to a real project within 24 hours.','Learning',ARRAY['habits','study'],'design','published','A simple daily routine for learning a new skill.');

INSERT INTO public.quizzes(course_id,title,description,passing_score,time_limit_minutes) SELECT id,'Course check-in','A short quiz to check what you have learned.',60,10 FROM public.courses WHERE is_demo;
INSERT INTO public.quiz_questions(quiz_id,kind,prompt,options,correct_answers,explanation,sort_order) SELECT id,'true_false','Short daily practice helps you remember more.',ARRAY['True','False'],ARRAY['True'],'Spaced, regular practice improves memory.',0 FROM public.quizzes;
INSERT INTO public.quiz_questions(quiz_id,kind,prompt,options,correct_answers,explanation,sort_order) SELECT id,'multiple','Which of these help you learn? (choose all that apply)',ARRAY['Taking notes','Skipping lessons','Practising on a project'],ARRAY['Taking notes','Practising on a project'],'Notes and practice both strengthen learning.',1 FROM public.quizzes;