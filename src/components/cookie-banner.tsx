import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { needsAnswer, onConsentChange, readChoice, saveChoices } from "@/lib/consent";
import { useT } from "@/lib/i18n";

const OPEN_EVENT = "kileleni:cookie-settings";
export const openCookieSettings = () => window.dispatchEvent(new Event(OPEN_EVENT));

export function CookieBanner() {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [settings, setSettings] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [advertising, setAdvertising] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const onPolicy = useRouterState({ select: s => s.location.pathname === "/privacy" });
  const gpc = typeof navigator !== "undefined" && (navigator as unknown as { globalPrivacyControl?: boolean }).globalPrivacyControl === true;

  useEffect(() => { void needsAnswer(["analytics", "advertising"]).then(n => { if (n) setOpen(true); }); }, []);
  useEffect(() => onConsentChange(() => { setAnalytics(readChoice("analytics") === "granted"); setAdvertising(readChoice("advertising") === "granted"); }), []);
  useEffect(() => { const h = () => { setAnalytics(readChoice("analytics") === "granted"); setAdvertising(readChoice("advertising") === "granted"); setSettings(true); setOpen(true); }; window.addEventListener(OPEN_EVENT, h); return () => window.removeEventListener(OPEN_EVENT, h); }, []);

  const modal = open && !onPolicy;
  useEffect(() => {
    const page = document.getElementById("page-root");
    if (!modal || !page) return;
    page.inert = true; const prev = document.body.style.overflow; document.body.style.overflow = "hidden";
    ref.current?.querySelector<HTMLElement>("button, a")?.focus();
    return () => { page.inert = false; document.body.style.overflow = prev; };
  }, [modal, settings]);
  useEffect(() => {
    if (!open || modal) { document.body.style.paddingBottom = ""; return; }
    document.body.style.paddingBottom = `${ref.current?.offsetHeight ?? 0}px`;
    return () => { document.body.style.paddingBottom = ""; };
  }, [open, modal, settings]);

  if (!open) return null;
  const done = (granted: boolean) => { saveChoices({ analytics: granted ? "granted" : "denied", advertising: granted ? "granted" : "denied" }); setOpen(false); setSettings(false); };
  const panel = <div ref={ref} role="dialog" aria-modal={modal ? true : undefined} aria-labelledby="cookie-title" className={modal ? "bg-background border rounded-lg shadow-lg p-6 max-w-lg w-full" : "fixed bottom-0 inset-x-0 z-50 bg-background border-t shadow-lg p-5"}>
    <div className={modal ? "" : "container"}>
      <h2 id="cookie-title" className="font-bold text-lg">{t("cookie.title")}</h2>
      <p className="text-sm text-muted-foreground mt-2 leading-6">{t("cookie.text")} <Link to="/privacy" className="text-primary underline">{t("legal.privacy")}</Link></p>
      {settings && <div className="mt-4 space-y-3 text-sm">
        <div className="flex justify-between gap-3 border rounded-md p-3"><span>{t("cookie.necessary")}</span><span className="text-muted-foreground">{t("cookie.always")}</span></div>
        <label className="flex justify-between gap-3 border rounded-md p-3"><span>{t("cookie.analytics")}<br /><span className="text-xs text-muted-foreground">{gpc ? t("cookie.gpc") : t("cookie.visits")}</span></span><input type="checkbox" checked={!gpc && analytics} disabled={gpc} onChange={e => setAnalytics(e.target.checked)} /></label>
        <label className="flex justify-between gap-3 border rounded-md p-3"><span>{t("cookie.advertising")}<br /><span className="text-xs text-muted-foreground">{gpc ? t("cookie.gpc") : t("cookie.ads")}</span></span><input type="checkbox" checked={!gpc && advertising} disabled={gpc} onChange={e => setAdvertising(e.target.checked)} /></label>
        <Button onClick={() => { saveChoices({ analytics: analytics ? "granted" : "denied", advertising: advertising ? "granted" : "denied" }); setOpen(false); setSettings(false); }}>{t("cookie.save")}</Button>
      </div>}
      <div className="flex flex-wrap gap-3 mt-5"><Button variant="outline" className="flex-1" onClick={() => done(false)}>{t("cookie.reject")}</Button><Button variant="outline" className="flex-1" onClick={() => done(true)}>{t("cookie.accept")}</Button>{!settings && <Button variant="link" onClick={() => setSettings(true)}>{t("cookie.settings")}</Button>}</div>
    </div></div>;
  return modal ? <div className="fixed inset-0 z-50 bg-black/50 grid place-items-center p-4">{panel}</div> : panel;
}
