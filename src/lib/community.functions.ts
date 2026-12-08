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
const cols = "id,user_id,author_name,body,created_at";

// Comments
export const getPostComments = createServerFn({ method: "GET" }).inputValidator(z.object({ postId: z.guid() })).handler(async ({ data }) => {
  const { data: rows } = await publicDb().from("comments").select(cols).eq("target_type", "post").eq("target_id", data.postId).order("created_at");
  return rows ?? [];
});
export const getLessonComments = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ lessonId: z.guid() })).handler(async ({ data, context }) => {
  const { data: rows } = await context.supabase.from("comments").select(cols).eq("target_type", "lesson").eq("target_id", data.lessonId).eq("status", "visible").order("created_at");
  return rows ?? [];
});
export const commentsOptions = (type: "post" | "lesson", id: string) => queryOptions({ queryKey: ["comments", type, id], queryFn: () => type === "post" ? getPostComments({ data: { postId: id } }) : getLessonComments({ data: { lessonId: id } }) });
export const postComment = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ type: z.enum(["post", "lesson"]), targetId: z.guid(), body: z.string().trim().min(1).max(3000) })).handler(async ({ data, context }) => {
  const db = context.supabase;
  const { data: profile } = await db.from("profiles").select("display_name").eq("id", context.userId).single();
  const { error } = await db.from("comments").insert({ target_type: data.type, target_id: data.targetId, body: data.body, user_id: context.userId, author_name: profile?.display_name || "Learner" });
  if (error) throw new Error(data.type === "lesson" ? "Only enrolled students can join this discussion." : "Couldn't post your comment.");
  return { success: true };
});
export const deleteComment = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ id: z.guid() })).handler(async ({ data, context }) => {
  const { error } = await context.supabase.from("comments").delete().eq("id", data.id);
  if (error) throw new Error("Couldn't remove the comment.");
  return { success: true };
});
export const moderateComment = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ id: z.guid(), status: z.enum(["visible", "hidden"]) })).handler(async ({ data, context }) => {
  await assertAdmin(context.supabase, context.userId);
  const { error } = await context.supabase.from("comments").update({ status: data.status }).eq("id", data.id);
  if (error) throw new Error("Couldn't update the comment.");
  return { success: true };
});

// Store
export const getStore = createServerFn({ method: "GET" }).handler(async () => {
  const db = publicDb();
  const [products, paths, courses] = await Promise.all([
    db.from("products").select("*").eq("status", "published").order("created_at"),
    db.from("learning_paths").select("*").eq("status", "published").order("created_at"),
    db.from("courses").select("id,slug,title,image_key,duration_minutes,level").eq("status", "published"),
  ]);
  return { products: products.data ?? [], paths: paths.data ?? [], courses: courses.data ?? [] };
});
export const storeOptions = () => queryOptions({ queryKey: ["store"], queryFn: () => getStore() });
export const getMyProducts = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data } = await context.supabase.from("product_purchases").select("product_id").eq("user_id", context.userId);
  return (data ?? []).map(r => r.product_id);
});
export const myProductsOptions = () => queryOptions({ queryKey: ["my-products"], queryFn: () => getMyProducts() });
export const claimProduct = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ productId: z.guid() })).handler(async ({ data, context }) => {
  const { error } = await context.supabase.rpc("claim_free_product", { _product_id: data.productId });
  if (error) throw new Error("Only free products can be claimed right now.");
  return { success: true };
});
export const getDownload = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ productId: z.guid() })).handler(async ({ data, context }) => {
  const { data: url } = await context.supabase.rpc("get_product_download", { _product_id: data.productId });
  if (!url) throw new Error("Claim this product to download it.");
  return { url };
});
export const checkCoupon = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ code: z.string().trim().min(1).max(40) })).handler(async ({ data, context }) => {
  const { data: percent } = await context.supabase.rpc("check_coupon", { _code: data.code });
  return { percent: percent ?? null };
});

// Achievements
export const getAchievements = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const db = context.supabase;
  const [lessons, quizzes, certs] = await Promise.all([
    db.from("lesson_progress").select("lesson_id", { count: "exact", head: true }).eq("user_id", context.userId).eq("completed", true),
    db.from("quiz_attempts").select("quiz_id").eq("user_id", context.userId).eq("passed", true),
    db.from("certificates").select("id", { count: "exact", head: true }).eq("user_id", context.userId),
  ]);
  return { lessons: lessons.count ?? 0, quizzes: new Set((quizzes.data ?? []).map(q => q.quiz_id)).size, certificates: certs.count ?? 0 };
});
export const achievementsOptions = () => queryOptions({ queryKey: ["achievements"], queryFn: () => getAchievements() });

// Administration
export const getAdminCommunity = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const db = context.supabase; await assertAdmin(db, context.userId);
  const [comments, products, files, coupons, paths, courses] = await Promise.all([
    db.from("comments").select("*").order("created_at", { ascending: false }).limit(200),
    db.from("products").select("*").order("created_at"),
    db.from("product_files").select("*"),
    db.from("coupons").select("*").order("created_at"),
    db.from("learning_paths").select("*").order("created_at"),
    db.from("courses").select("id,title").order("title"),
  ]);
  return { comments: comments.data ?? [], products: products.data ?? [], files: files.data ?? [], coupons: coupons.data ?? [], paths: paths.data ?? [], courses: courses.data ?? [] };
});
export const adminCommunityOptions = () => queryOptions({ queryKey: ["admin-community"], queryFn: () => getAdminCommunity() });
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
export const saveProduct = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ id: z.guid().optional(), slug, title: z.string().min(3).max(160), description: z.string().max(2000), kind: z.enum(["download", "bundle"]), price_cents: z.number().int().min(0), image_key: z.enum(["design", "code", "marketing", "business"]), course_ids: z.array(z.guid()).max(50), status: z.enum(["draft", "published"]), file_url: z.string().max(1000) })).handler(async ({ data, context }) => {
  const db = context.supabase; await assertAdmin(db, context.userId);
  const { id, file_url, ...product } = data;
  const r = id ? await db.from("products").update(product).eq("id", id).select("id").single() : await db.from("products").insert(product).select("id").single();
  if (r.error || !r.data) throw new Error("Product couldn't be saved. Check that its URL is unique.");
  if (file_url) { const f = await db.from("product_files").upsert({ product_id: r.data.id, file_url }); if (f.error) throw new Error("Download link couldn't be saved."); }
  return { success: true };
});
export const saveCoupon = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ code: z.string().trim().min(3).max(40).transform(s => s.toUpperCase()), percent_off: z.number().int().min(1).max(100), active: z.boolean(), expires_at: z.string().nullable() })).handler(async ({ data, context }) => {
  const db = context.supabase; await assertAdmin(db, context.userId);
  const { error } = await db.from("coupons").upsert(data);
  if (error) throw new Error("Coupon couldn't be saved.");
  return { success: true };
});
export const savePath = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ id: z.guid().optional(), slug, title: z.string().min(3).max(160), description: z.string().max(2000), course_ids: z.array(z.guid()).max(50), status: z.enum(["draft", "published"]) })).handler(async ({ data, context }) => {
  const db = context.supabase; await assertAdmin(db, context.userId);
  const { id, ...path } = data;
  const r = id ? await db.from("learning_paths").update(path).eq("id", id) : await db.from("learning_paths").insert(path);
  if (r.error) throw new Error("Learning path couldn't be saved. Check that its URL is unique.");
  return { success: true };
});
