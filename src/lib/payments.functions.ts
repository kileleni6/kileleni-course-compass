import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const startCoursePayment = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ courseId: z.guid(), phone: z.string().regex(/^(\+?255|0)[67]\d{8}$/, "Use a Tanzanian mobile number, e.g. 0712345678"), name: z.string().min(2).max(80) }))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { createSnippePayment } = await import("./snippe.server");
    const { data: course } = await supabaseAdmin.from("courses").select("id,price_cents,currency,status").eq("id", data.courseId).maybeSingle();
    if (!course || course.status !== "published" || course.currency !== "TZS") throw new Error("This course can't be bought with mobile money yet.");
    const amount = Math.round(course.price_cents / 100);
    if (amount < 500) throw new Error("This course price is below the mobile money minimum of TZS 500.");
    const phone = "255" + data.phone.replace(/^\+?255|^0/, "");
    const { data: row, error } = await supabaseAdmin.from("course_payments").insert({ user_id: context.userId, course_id: course.id, amount_tzs: amount, phone }).select("id").single();
    if (error || !row) throw new Error("Payment could not be started.");
    const [firstname, ...rest] = data.name.trim().split(/\s+/);
    const { data: u } = await supabaseAdmin.auth.admin.getUserById(context.userId);
    const origin = new URL(getRequest().url).origin;
    const reference = await createSnippePayment({ amount, phone, firstname: firstname ?? "Student", lastname: rest.join(" ") || "Kileleni", email: u.user?.email ?? "student@kileleni.app", webhookUrl: `${origin}/api/public/snippe-webhook`, paymentId: row.id });
    await supabaseAdmin.from("course_payments").update({ reference }).eq("id", row.id);
    return { reference };
  });

export const checkCoursePayment = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ reference: z.string().min(8).max(100) }))
  .handler(async ({ data, context }) => {
    const { data: own } = await context.supabase.from("course_payments").select("id").eq("reference", data.reference).maybeSingle();
    if (!own) throw new Error("Payment not found.");
    const { syncSnippePayment } = await import("./snippe.server");
    return { status: await syncSnippePayment(data.reference) };
  });
