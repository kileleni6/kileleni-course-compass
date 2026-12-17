import { T, useI18n } from "@/lib/i18n";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, Compass, Sprout } from "lucide-react";
import { Button } from "@/components/ui/button";
import { heroImage } from "@/lib/catalog";
import { translatedHead } from "@/lib/page-meta";
export const Route = createFileRoute("/about")({ head: () => translatedHead("meta.about.t", "meta.about.d"), component: About });
function About() {
  const { t: tr, label: localLabel, price: localPrice, date: localDate, lang } = useI18n();
 return <div className="page-enter"><section className="hero"><img src={heroImage} className="hero-image" alt={tr("about.alt")} /><div className="container hero-content"><div className="eyebrow"><T k="about.eyebrow" /></div><h1 className="mt-5">Kileleni.<br /><span><T k="shell.rights" /></span></h1><p className="hero-copy mt-6"><T k="about.copy" /></p><Button asChild className="mt-6"><Link to="/courses" search={{}}><T k="about.cta" /> <ArrowRight /></Link></Button></div></section><section className="section container"><h2 className="section-title"><T k="about.title" /></h2><div className="grid md:grid-cols-3 gap-10 mt-8">{[{ icon: BookOpen, title: tr("about.v1t"), text: tr("about.v1x") }, { icon: Compass, title: tr("about.v2t"), text: tr("about.v2x") }, { icon: Sprout, title: tr("about.v3t"), text: tr("about.v3x") }].map(v => <div key={v.title}><v.icon className="text-primary" size={30} /><h3 className="font-bold text-lg mt-5">{v.title}</h3><p className="text-sm leading-7 text-muted-foreground mt-3">{v.text}</p></div>)}</div></section></div>; }