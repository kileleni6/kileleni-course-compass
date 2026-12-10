import { createServerFn } from "@tanstack/react-start";
import { queryOptions } from "@tanstack/react-query";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { publicDb } from "./public-db.server";

export const getCourses = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await publicDb().from("courses").select("*").eq("status", "published").order("created_at", { ascending: false });
  if (error) throw new Error("We couldn't load the courses. Please try again.");
  return data ?? [];
});
export const coursesOptions = () => queryOptions({ queryKey: ["courses"], queryFn: () => getCourses() });
export const getCourse = createServerFn({ method: "GET" }).inputValidator(z.object({ slug: z.string() })).handler(async ({ data }) => {
  const db = publicDb();
  const { data: course, error } = await db.from("courses").select("*").eq("slug", data.slug).eq("status", "published").maybeSingle();
  if (error) throw new Error("Course unavailable.");
  if (!course) return null;
  const { data: previews } = await db.from("lessons").select("id,title,duration_minutes,content,video_url,section_title").eq("course_id", course.id).eq("preview", true).order("position");
  return { course, previews: previews ?? [] };
});
export const courseOptions = (slug: string) => queryOptions({ queryKey: ["course", slug], queryFn: () => getCourse({ data: { slug } }) });
export const getDashboard = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const db = context.supabase;
  const [profile, enrollments, wishlist, progress, role] = await Promise.all([
    db.from("profiles").select("*").eq("id", context.userId).single(),
    db.from("enrollments").select("*,courses(*)").eq("user_id", context.userId),
    db.from("wishlist").select("*,courses(*)").eq("user_id", context.userId),
    db.from("lesson_progress").select("*,lessons(course_id)").eq("user_id", context.userId),
    db.rpc("has_role", { _user_id: context.userId, _role: "admin" }),
  ]);
  if (enrollments.error || profile.error || progress.error) throw new Error("We couldn't load your learning dashboard.");
  const courseIds = (enrollments.data ?? []).map(e => e.course_id);
  const lessons = courseIds.length ? await db.from("lessons").select("id,course_id").in("course_id", courseIds) : { data: [] };
  return { profile: profile.data, enrollments: enrollments.data ?? [], wishlist: wishlist.data ?? [], progress: progress.data ?? [], lessons: lessons.data ?? [], isAdmin: role.data === true };
});
export const dashboardOptions = () => queryOptions({ queryKey: ["dashboard"], queryFn: () => getDashboard() });
export const enrollFree = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ courseId: z.guid() })).handler(async ({ data, context }) => {
  const { error } = await context.supabase.rpc("enroll_free_course", { _course_id: data.courseId });
  if (error) throw new Error("Only published free courses can be enrolled in here.");
  return { courseId: data.courseId };
});
export const toggleWishlist = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ courseId: z.guid() })).handler(async ({ data, context }) => {
  const db = context.supabase;
  const { data: existing } = await db.from("wishlist").select("course_id").eq("course_id", data.courseId).eq("user_id", context.userId).maybeSingle();
  const result = existing ? await db.from("wishlist").delete().eq("course_id", data.courseId).eq("user_id", context.userId) : await db.from("wishlist").insert({ course_id: data.courseId, user_id: context.userId });
  if (result.error) throw new Error("Couldn't update your saved courses.");
  return { saved: !existing };
});
export const getLearning = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ courseId: z.guid() })).handler(async ({ data, context }) => {
  const db = context.supabase;
  const { data: enrollment } = await db.from("enrollments").select("id").eq("user_id", context.userId).eq("course_id", data.courseId).maybeSingle();
  if (!enrollment) throw new Error("Enroll in this course before accessing lessons.");
  const [course, lessons, progress] = await Promise.all([db.from("courses").select("*").eq("id", data.courseId).single(), db.from("lessons").select("*").eq("course_id", data.courseId).order("position"), db.from("lesson_progress").select("*").eq("user_id", context.userId)]);
  if (course.error || lessons.error || progress.error) throw new Error("Unable to load this lesson.");
  return { course: course.data, lessons: lessons.data ?? [], progress: progress.data ?? [] };
});
export const learningOptions = (courseId: string) => queryOptions({ queryKey: ["learning", courseId], queryFn: () => getLearning({ data: { courseId } }) });
export const saveProgress = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ lessonId: z.uuid(), completed: z.boolean(), notes: z.string().max(20000), watchedSeconds: z.number().int().min(0).default(0) })).handler(async ({ data, context }) => {
  const { error } = await context.supabase.from("lesson_progress").upsert({ user_id: context.userId, lesson_id: data.lessonId, completed: data.completed, notes: data.notes, watched_seconds: data.watchedSeconds, updated_at: new Date().toISOString() });
  if (error) throw new Error("Couldn't save your progress. Please try again.");
  return { success: true };
});
export const getAdminCourses = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data: allowed } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  if (!allowed) throw new Error("Administrator access required.");
  const { data, error } = await context.supabase.from("courses").select("*,lessons(*)").order("created_at", { ascending: false });
  if (error) throw new Error("Couldn't load courses.");
  return data ?? [];
});
export const adminOptions = () => queryOptions({ queryKey: ["admin-courses"], queryFn: () => getAdminCourses() });
export const saveCourse = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ id: z.guid().optional(), title: z.string().min(3).max(160), slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/), description: z.string().min(10), category: z.string().min(1), instructor: z.string().min(1), price_cents: z.number().int().min(0), duration_minutes: z.number().int().positive(), level: z.enum(["Beginner", "Intermediate", "Advanced"]), status: z.enum(["draft", "published"]), image_key: z.enum(["design", "code", "marketing", "business"]), currency: z.string().optional() })).handler(async ({ data, context }) => {
  const { data: allowed } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  if (!allowed) throw new Error("Administrator access required.");
  const { id, currency: _c, ...rest } = data; const course = { ...rest, currency: "TZS" };
  const result = id ? await context.supabase.from("courses").update(course).eq("id", id).select().single() : await context.supabase.from("courses").insert(course).select().single();
  if (result.error) throw new Error("Course could not be saved. Check that its URL is unique.");
  return result.data;
});
export const saveLesson = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ id: z.uuid().optional(), course_id: z.guid(), title: z.string().min(3), content: z.string().min(5), section_title: z.string().min(1), position: z.number().int().min(0), duration_minutes: z.number().int().positive(), preview: z.boolean(), video_url: z.union([z.url().startsWith("https://"), z.literal("")]) })).handler(async ({ data, context }) => {
  const { data: allowed } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  if (!allowed) throw new Error("Administrator access required.");
  const { id, ...lesson } = data;
  const values = { ...lesson, video_url: lesson.video_url || null };
  const result = id ? await context.supabase.from("lessons").update(values).eq("id", id) : await context.supabase.from("lessons").insert(values);
  if (result.error) throw new Error("Lesson couldn't be saved.");
  return { success: true };
});