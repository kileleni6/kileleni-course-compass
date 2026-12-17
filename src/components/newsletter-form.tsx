import { T, useI18n } from "@/lib/i18n";
import { useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { subscribeNewsletter } from "@/lib/extras.functions";
export function NewsletterForm() {
  const { t: tr, label: localLabel, price: localPrice, date: localDate, lang } = useI18n();

  const [email, setEmail] = useState(""); const [busy, setBusy] = useState(false); const subscribe = useServerFn(subscribeNewsletter);
  async function submit(e: FormEvent) { e.preventDefault(); setBusy(true); try { await subscribe({ data: { email } }); setEmail(""); toast.success(tr("news.ok")); } catch { toast.error(tr("news.err")); } finally { setBusy(false); } }
  return <form onSubmit={submit} className="flex gap-2 mt-5 max-w-sm"><input type="email" required aria-label={tr("news.label")} placeholder={tr("news.ph")} className="field py-2" value={email} onChange={e => setEmail(e.target.value)} /><Button type="submit" disabled={busy}><T k="news.btn" /></Button></form>;
}
