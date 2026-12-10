import { supabaseAdmin } from "@/integrations/supabase/client.server";

const API = "https://api.snippe.sh/v1/payments";
type Status = "pending" | "completed" | "failed" | "voided" | "expired";
const statuses: Status[] = ["pending", "completed", "failed", "voided", "expired"];

function key() { const k = process.env["SNIPPE_API_KEY"]; if (!k) throw new Error("Payments are not configured."); return k; }

export async function createSnippePayment(input: { amount: number; phone: string; firstname: string; lastname: string; email: string; webhookUrl: string; paymentId: string }) {
  const res = await fetch(API, { method: "POST", headers: { Authorization: `Bearer ${key()}`, "Content-Type": "application/json", "Idempotency-Key": input.paymentId }, body: JSON.stringify({ payment_type: "mobile", details: { amount: input.amount, currency: "TZS" }, phone_number: input.phone, customer: { firstname: input.firstname, lastname: input.lastname, email: input.email }, webhook_url: input.webhookUrl, metadata: { payment_id: input.paymentId } }) });
  const body = (await res.json().catch(() => null)) as { data?: { reference?: string } } | null;
  if (!res.ok || !body?.data?.reference) { console.error("Snippe create failed", res.status, JSON.stringify(body)); throw new Error("The mobile money request could not be sent. Check the phone number and try again."); }
  return body.data.reference;
}

/** Asks Snippe for the real status (never trusts a webhook body) and unlocks the course when completed. */
export async function syncSnippePayment(reference: string): Promise<Status | null> {
  const { data: payment } = await supabaseAdmin.from("course_payments").select("id,user_id,course_id,amount_tzs,status").eq("reference", reference).maybeSingle();
  if (!payment) return null;
  if (payment.status === "completed") return "completed";
  const res = await fetch(`${API}/${encodeURIComponent(reference)}`, { headers: { Authorization: `Bearer ${key()}` } });
  if (!res.ok) return payment.status as Status;
  const body = (await res.json().catch(() => null)) as { data?: { status?: string; amount?: { value?: number } } } | null;
  const status = statuses.find(s => s === body?.data?.status) ?? "pending";
  const paidEnough = (body?.data?.amount?.value ?? 0) >= payment.amount_tzs;
  const final: Status = status === "completed" && !paidEnough ? "failed" : status;
  await supabaseAdmin.from("course_payments").update({ status: final, updated_at: new Date().toISOString() }).eq("id", payment.id);
  if (final === "completed") await supabaseAdmin.from("enrollments").upsert({ user_id: payment.user_id, course_id: payment.course_id }, { onConflict: "user_id,course_id", ignoreDuplicates: true });
  return final;
}
