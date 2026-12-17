import { T, useI18n } from "@/lib/i18n";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/catalog";
export const Route = createFileRoute("/reset-password")({ head: () => pageHead("Reset your password", "Securely set a new password for your Kileleni account.", true), component: ResetPassword });
function ResetPassword() {
  const { t: tr, label: localLabel, price: localPrice, date: localDate, lang } = useI18n();

  const [password, setPassword] = useState(""); const [confirm, setConfirm] = useState(""); const [recovery, setRecovery] = useState(false); const [error, setError] = useState(""); const [done, setDone] = useState(false); const [busy, setBusy] = useState(false);
  useEffect(() => { const hasRecovery = new URLSearchParams(window.location.hash.slice(1)).get("type") === "recovery"; const hasCode = new URLSearchParams(window.location.search).has("code"); setRecovery(hasRecovery || hasCode); }, []);
  async function submit(e: FormEvent) { e.preventDefault(); if (!recovery) { setError(tr("reset.openLink")); return; } if (password !== confirm) { setError(tr("reset.mismatch")); return; } setBusy(true); const { error } = await supabase.auth.updateUser({ password }); setBusy(false); if (error) setError(error.message); else setDone(true); }
  return <div className="auth-panel"><h1 className="text-2xl font-bold"><T k="reset.title" /></h1>{done ? <p role="status" className="text-primary mt-6"><T k="reset.done" /></p> : <form onSubmit={submit} className="mt-7 space-y-5"><label className="block"><span className="field-label"><T k="reset.new" /></span><input className="field" type="password" autoComplete="new-password" minLength={8} required value={password} onChange={e => setPassword(e.target.value)} /></label><label className="block"><span className="field-label"><T k="reset.confirm" /></span><input className="field" type="password" autoComplete="new-password" minLength={8} required value={confirm} onChange={e => setConfirm(e.target.value)} /></label>{error && <p role="alert" className="text-destructive text-sm">{error}</p>}<Button type="submit" disabled={busy} className="w-full">{busy ? tr("reset.updating") : tr("reset.update")}</Button></form>}</div>;
}