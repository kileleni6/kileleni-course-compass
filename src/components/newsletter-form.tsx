import { useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { subscribeNewsletter } from "@/lib/extras.functions";
export function NewsletterForm() {
  const [email, setEmail] = useState(""); const [busy, setBusy] = useState(false); const subscribe = useServerFn(subscribeNewsletter);
  async function submit(e: FormEvent) { e.preventDefault(); setBusy(true); try { await subscribe({ data: { email } }); setEmail(""); toast.success("You're subscribed. Welcome!"); } catch { toast.error("Please enter a valid email address."); } finally { setBusy(false); } }
  return <form onSubmit={submit} className="flex gap-2 mt-5 max-w-sm"><input type="email" required aria-label="Email for newsletter" placeholder="Your email for learning tips" className="field py-2" value={email} onChange={e => setEmail(e.target.value)} /><Button type="submit" disabled={busy}>Subscribe</Button></form>;
}
