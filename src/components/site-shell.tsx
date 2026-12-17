import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { ArrowUpRight, BookOpen, Menu, Moon, Sun, X, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "./session";
import { NewsletterForm } from "./newsletter-form";
import { languages, useLang, useT, T, useI18n } from "@/lib/i18n";
import { Globe } from "lucide-react";
import { openCookieSettings } from "./cookie-banner";
function LanguageSelect() { const { lang, setLang } = useLang(); const t = useT(); return <label className="flex items-center gap-1.5 text-xs"><Globe size={16} aria-hidden="true" /><span className="sr-only">{t("lang")}</span><select aria-label={t("lang")} className="bg-transparent border rounded-md px-1.5 py-1.5 text-xs" value={lang} onChange={e => { const f = languages.find(l => l.code === e.target.value); if (f) setLang(f.code); }}>{languages.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}</select></label>; }

export function Brand() {
  const { t: tr, label: localLabel, price: localPrice, date: localDate, lang } = useI18n();
 return <Link to="/" className="brand" aria-label={tr("shell.home")}><span className="brand-symbol"><BookOpen size={21} strokeWidth={2.4} /></span>Kileleni<span className="text-primary text-sm self-end mb-1">.</span></Link>; }
export function SiteHeader() {
  const { t: tr, label: localLabel, price: localPrice, date: localDate, lang } = useI18n();

  const { user } = useSession();
  const t = useT();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [menu, setMenu] = useState(false);
  const [dark, setDark] = useState(false);
  useEffect(() => { document.documentElement.classList.toggle("dark", dark); }, [dark]);
  const signOut = async () => { await queryClient.cancelQueries(); queryClient.clear(); await supabase.auth.signOut(); await navigate({ to: "/auth", replace: true }); };
  return <><header className="site-header"><div className="container flex items-center justify-between gap-5"><Brand /><nav className="desktop-nav flex items-center gap-8"><Link to="/courses" search={{}} className="nav-link" activeProps={{ className: "nav-link active" }}>{t("nav.courses")}</Link><Link to="/paths" className="nav-link" activeProps={{ className: "nav-link active" }}>{t("nav.paths")}</Link><Link to="/store" className="nav-link" activeProps={{ className: "nav-link active" }}>{t("nav.store")}</Link><Link to="/blog" search={{}} className="nav-link" activeProps={{ className: "nav-link active" }}>{t("nav.blog")}</Link><Link to="/portfolio" className="nav-link" activeProps={{ className: "nav-link active" }}>{t("nav.portfolio")}</Link><Link to="/dashboard" className="nav-link">{t("nav.learning")}</Link></nav><div className="flex items-center gap-3"><LanguageSelect /><Button variant="ghost" size="icon" title={dark ? tr("shell.light") : tr("shell.dark")} aria-label={dark ? tr("shell.light") : tr("shell.dark")} onClick={() => setDark(!dark)}>{dark ? <Sun /> : <Moon />}</Button>{user ? <><Button asChild variant="outline" className="hidden sm:inline-flex"><Link to="/dashboard">{t("nav.classroom")}</Link></Button><Button variant="ghost" size="icon" title={tr("shell.signout")} aria-label={tr("shell.signout")} onClick={signOut}><LogOut /></Button></> : <><Button asChild variant="ghost" className="hidden sm:inline-flex"><Link to="/auth">{t("nav.login")}</Link></Button><Button asChild className="h-10 px-5"><Link to="/auth">{t("nav.start")} <ArrowUpRight /></Link></Button></>}<Button variant="ghost" size="icon" className="mobile-nav" aria-label={tr("shell.menu")} onClick={() => setMenu(!menu)}>{menu ? <X /> : <Menu />}</Button></div></div></header>{menu && <nav className="container py-5 flex flex-col gap-5" onClick={() => setMenu(false)}><Link to="/courses" search={{}}>{t("nav.courses")}</Link><Link to="/paths">{t("nav.paths")}</Link><Link to="/store">{t("nav.store")}</Link><Link to="/blog" search={{}}>{t("nav.blog")}</Link><Link to="/about">{t("nav.about")}</Link><Link to="/portfolio">{t("nav.portfolio")}</Link><Link to="/dashboard">{t("nav.learning")}</Link><Link to="/auth"><T k="shell.account" /></Link></nav>}</>;
}
export function SiteFooter() {
  const t = useT();
  return <footer className="site-footer"><div className="container"><div className="flex flex-col sm:flex-row justify-between gap-6"><div><Brand /><p className="text-sm text-muted-foreground mt-3">{t("footer.tag")}</p></div><div><nav className="flex flex-wrap gap-6 text-sm text-muted-foreground"><Link to="/courses" search={{}}>{t("nav.courses")}</Link><Link to="/paths">{t("nav.paths")}</Link><Link to="/store">{t("nav.store")}</Link><Link to="/blog" search={{}}>{t("nav.blog")}</Link><Link to="/about">{t("nav.about")}</Link><Link to="/portfolio">{t("nav.portfolio")}</Link><Link to="/verify">{t("nav.verify")}</Link><Link to="/contact">{t("legal.contact")}</Link></nav><NewsletterForm /></div></div><div className="border-t mt-7 pt-5 flex flex-wrap justify-between gap-3 text-xs text-muted-foreground"><span>© {new Date().getFullYear()} Kileleni. {t("shell.rights")}</span><nav className="flex flex-wrap gap-4"><Link to="/privacy">{t("legal.privacy")}</Link><Link to="/terms">{t("legal.terms")}</Link><Link to="/refund">{t("legal.refund")}</Link><button type="button" className="underline-offset-2 hover:underline" onClick={openCookieSettings}>{t("cookie.settings")}</button><a href="tel:+255758477600">+255 758 477 600</a><a href="mailto:help@killeni.net">help@killeni.net</a></nav></div></div></footer>;
}