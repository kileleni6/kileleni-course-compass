import { createServerFn } from "@tanstack/react-start";
import { queryOptions } from "@tanstack/react-query";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { publicDb } from "./public-db.server";

type Db = { rpc: (fn: "has_role", args: { _user_id: string; _role: "admin" }) => PromiseLike<{ data: boolean | null }> };
async function assertAdmin(db: Db, userId: string) {
  const { data } = await db.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (!data) throw new Error("Administrator access required.");
}

// Reviews
export const getReviews = createServerFn({ method: "GET" }).inputValidator(z.object({ courseId: z.guid() })).handler(async ({ data }) => {
  const { data: rows, error } = await publicDb().from("course_reviews").select("user_id,reviewer_name,rating,comment,created_at").eq("course_id", data.courseId).order("created_at", { ascending: false });
  if (error) return [];
  return rows ?? [];
});
export const reviewsOptions = (courseId: string) => queryOptions({ queryKey: ["reviews", courseId], queryFn: () => getReviews({ data: { courseId } }) });
export const saveReview = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ courseId: z.guid(), rating: z.number().int().min(1).max(5), comment: z.string().max(2000) })).handler(async ({ data, context }) => {
  const db = context.supabase;
  const { data: profile } = await db.from("profiles").select("display_name").eq("id", context.userId).single();
  const { error } = await db.from("course_reviews").upsert({ user_id: context.userId, course_id: data.courseId, rating: data.rating, comment: data.comment, reviewer_name: profile?.display_name || "Learner" });
  if (error) throw new Error("Only enrolled students can review this course.");
  return { success: true };
});

// Quizzes
export const getCourseQuizzes = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ courseId: z.guid() })).handler(async ({ data, context }) => {
  const db = context.supabase;
  const [quizzes, attempts, cert] = await Promise.all([
    db.from("quizzes").select("*").eq("course_id", data.courseId).order("sort_order"),
    db.from("quiz_attempts").select("quiz_id,score,passed,created_at").eq("user_id", context.userId).order("created_at", { ascending: false }),
    db.from("certificates").select("code").eq("user_id", context.userId).eq("course_id", data.courseId).maybeSingle(),
  ]);
  return { quizzes: quizzes.data ?? [], attempts: attempts.data ?? [], certificate: cert.data?.code ?? null };
});
export const courseQuizzesOptions = (courseId: string) => queryOptions({ queryKey: ["quizzes", courseId], queryFn: () => getCourseQuizzes({ data: { courseId } }) });
export const getQuiz = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ quizId: z.guid() })).handler(async ({ data, context }) => {
  const db = context.supabase;
  const { data: quiz } = await db.from("quizzes").select("*").eq("id", data.quizId).maybeSingle();
  if (!quiz) throw new Error("Enroll in this course to take its quiz.");
  const { data: questions } = await db.rpc("get_quiz_questions", { _quiz_id: data.quizId });
  return { quiz, questions: questions ?? [] };
});
export const quizOptions = (quizId: string) => queryOptions({ queryKey: ["quiz", quizId], queryFn: () => getQuiz({ data: { quizId } }) });
export const submitQuiz = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ quizId: z.guid(), answers: z.record(z.string(), z.array(z.string().max(500)).max(20)) })).handler(async ({ data, context }) => {
  const { data: result, error } = await context.supabase.rpc("submit_quiz", { _quiz_id: data.quizId, _answers: data.answers });
  if (error || !result) throw new Error("Couldn't submit your answers.");
  return result as { score: number; passed: boolean; results: { id: string; correct: boolean; explanation: string; answers: string[] }[] };
});

// Certificates
export const claimCertificate = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ courseId: z.guid() })).handler(async ({ data, context }) => {
  const { data: code, error } = await context.supabase.rpc("claim_certificate", { _course_id: data.courseId });
  if (error || !code) throw new Error(error?.message.includes("quiz") ? "Pass every quiz in this course first." : "Complete every lesson in this course first.");
  return { code };
});
export const getMyCertificates = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data } = await context.supabase.from("certificates").select("code,course_title,issued_at").eq("user_id", context.userId).order("issued_at", { ascending: false });
  return data ?? [];
});
export const myCertificatesOptions = () => queryOptions({ queryKey: ["certificates"], queryFn: () => getMyCertificates() });
export const verifyCertificate = createServerFn({ method: "GET" }).inputValidator(z.object({ code: z.string().max(40) })).handler(async ({ data }) => {
  const { data: rows } = await publicDb().rpc("verify_certificate", { _code: data.code });
  return rows?.[0] ?? null;
});
export const verifyOptions = (code: string) => queryOptions({ queryKey: ["verify", code], queryFn: () => verifyCertificate({ data: { code } }) });

// Blog
export const getPosts = createServerFn({ method: "GET" }).handler(async () => {
  const { data } = await publicDb().from("blog_posts").select("id,slug,title,excerpt,category,tags,author,image_key,published_at,content").order("published_at", { ascending: false });
  return data ?? [];
});
export const postsOptions = () => queryOptions({ queryKey: ["posts"], queryFn: () => getPosts() });
export const getPost = createServerFn({ method: "GET" }).inputValidator(z.object({ slug: z.string().max(200) })).handler(async ({ data }) => {
  const db = publicDb();
  const { data: post } = await db.from("blog_posts").select("*").eq("slug", data.slug).maybeSingle();
  if (!post) return null;
  const { data: related } = await db.from("blog_posts").select("slug,title,excerpt").eq("category", post.category).neq("id", post.id).limit(3);
  return { post, related: related ?? [] };
});
export const postOptions = (slug: string) => queryOptions({ queryKey: ["post", slug], queryFn: () => getPost({ data: { slug } }) });
export const subscribeNewsletter = createServerFn({ method: "POST" }).inputValidator(z.object({ email: z.email().max(254) })).handler(async ({ data }) => {
  const { error } = await publicDb().rpc("subscribe_newsletter", { _email: data.email });
  if (error) throw new Error("Couldn't subscribe that email.");
  return { success: true };
});

// Administration
export const getAdminExtras = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const db = context.supabase; await assertAdmin(db, context.userId);
  const [posts, quizzes, courses, subs] = await Promise.all([
    db.from("blog_posts").select("*").order("published_at", { ascending: false }),
    db.from("quizzes").select("*,quiz_questions(*)").order("created_at"),
    db.from("courses").select("id,title").order("title"),
    db.from("newsletter_subscribers").select("email", { count: "exact", head: true }),
  ]);
  return { posts: posts.data ?? [], quizzes: quizzes.data ?? [], courses: courses.data ?? [], subscribers: subs.count ?? 0 };
});
export const adminExtrasOptions = () => queryOptions({ queryKey: ["admin-extras"], queryFn: () => getAdminExtras() });
export const savePost = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ id: z.guid().optional(), slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/), title: z.string().min(3).max(200), excerpt: z.string().max(400), content: z.string().min(10), category: z.string().min(1), tags: z.array(z.string()).max(10), author: z.string().min(1), image_key: z.enum(["design", "code", "marketing", "business"]), status: z.enum(["draft", "published"]), published_at: z.string(), seo_description: z.string().max(200) })).handler(async ({ data, context }) => {
  const db = context.supabase; await assertAdmin(db, context.userId);
  const { id, ...post } = data;
  const r = id ? await db.from("blog_posts").update(post).eq("id", id) : await db.from("blog_posts").insert(post);
  if (r.error) throw new Error("Article couldn't be saved. Check that its URL is unique.");
  return { success: true };
});
export const saveQuiz = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ id: z.guid().optional(), course_id: z.guid(), title: z.string().min(3), description: z.string(), passing_score: z.number().int().min(0).max(100), time_limit_minutes: z.number().int().positive().nullable() })).handler(async ({ data, context }) => {
  const db = context.supabase; await assertAdmin(db, context.userId);
  const { id, ...quiz } = data;
  const r = id ? await db.from("quizzes").update(quiz).eq("id", id) : await db.from("quizzes").insert(quiz);
  if (r.error) throw new Error("Quiz couldn't be saved.");
  return { success: true };
});
export const saveQuestion = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ quiz_id: z.guid(), kind: z.enum(["single", "multiple", "true_false", "short"]), prompt: z.string().min(3), options: z.array(z.string().min(1)).max(10), correct_answers: z.array(z.string().min(1)).min(1), explanation: z.string(), sort_order: z.number().int().min(0) })).handler(async ({ data, context }) => {
  const db = context.supabase; await assertAdmin(db, context.userId);
  const { error } = await db.from("quiz_questions").insert(data);
  if (error) throw new Error("Question couldn't be saved.");
  return { success: true };
});
export const deleteQuestion = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ id: z.guid() })).handler(async ({ data, context }) => {
  const db = context.supabase; await assertAdmin(db, context.userId);
  const { error } = await db.from("quiz_questions").delete().eq("id", data.id);
  if (error) throw new Error("Question couldn't be removed.");
  return { success: true };
});
