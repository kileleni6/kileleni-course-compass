import { useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { Smartphone } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { checkCoursePayment, startCoursePayment } from "@/lib/payments.functions";
import { useT, T, useI18n } from "@/lib/i18n";

export function MobileMoneyCheckout({ courseId }: { courseId: string }) {
  const { t: tr, label: localLabel, price: localPrice, date: localDate, lang } = useI18n();

  const t = useT();
  const start = useServerFn(startCoursePayment); const check = useServerFn(checkCoursePayment);
  const client = useQueryClient(); const navigate = useNavigate();
  const [phone, setPhone] = useState(""); const [name, setName] = useState(""); const [reference, setReference] = useState<string | null>(null); const [busy, setBusy] = useState(false);
  async function pay(e: FormEvent) { e.preventDefault(); setBusy(true); try { const r = await start({ data: { courseId, phone: phone.replace(/\s/g, ""), name } }); setReference(r.reference); toast.success(t("pay.sent")); } catch (err) { toast.error(err instanceof Error ? err.message : tr("pay.failed")); } finally { setBusy(false); } }
  async function confirm() { if (!reference) return; setBusy(true); try { const r = await check({ data: { reference } }); if (r.status === "completed") { await client.invalidateQueries({ queryKey: ["dashboard"] }); toast.success(t("pay.done")); await navigate({ to: "/learn/$courseId", params: { courseId } }); } else if (r.status === "pending") toast(t("pay.pending")); else { toast.error(t("pay.failed")); setReference(null); } } catch (err) { toast.error(err instanceof Error ? err.message : tr("pay.failed")); } finally { setBusy(false); } }
  if (reference) return <div className="mt-6 space-y-3"><p className="text-sm leading-6">{t("pay.approve")}</p><Button className="w-full h-12" onClick={confirm} disabled={busy}>{busy ? "…" : t("pay.check")}</Button></div>;
  return <form onSubmit={pay} className="mt-6 space-y-3"><label className="block"><span className="field-label">{t("pay.name")}</span><input className="field" required minLength={2} autoComplete="name" value={name} onChange={e => setName(e.target.value)} /></label><label className="block"><span className="field-label">{t("pay.phone")}</span><input className="field" required inputMode="tel" placeholder="0712 345 678" value={phone} onChange={e => setPhone(e.target.value)} /></label><Button type="submit" className="w-full h-12" disabled={busy}><Smartphone />{busy ? "…" : t("pay.button")}</Button><p className="text-xs text-muted-foreground leading-5">M-Pesa, Airtel Money, Mixx by Yas, Halotel</p></form>;
}
