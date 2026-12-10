import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowUpRight, Bitcoin, Building2, Code2, Landmark, PiggyBank, Puzzle, Smartphone } from "lucide-react";
import { portfolioOptions } from "@/lib/portfolio.functions";
import { pageHead } from "@/lib/catalog";
import { useT } from "@/lib/i18n";

export const Route = createFileRoute("/portfolio")({
  head: () => pageHead("Mr. Kileleni — Portfolio", "Uwekezaji wa Mr. Kileleni katika hisa za DSE, UTT AMIS, hatifungani za Serikali na crypto, pamoja na miradi yake ya programu."),
  loader: ({ context }) => context.queryClient.ensureQueryData(portfolioOptions()),
  errorComponent: () => <div className="container empty-state">Portfolio haikupakia.</div>,
  notFoundComponent: () => <div className="container empty-state">Haipatikani.</div>,
  component: Portfolio,
});
const icons = { shares: Building2, utt: PiggyBank, bonds: Landmark, crypto: Bitcoin, project: Code2, app: Smartphone, extension: Puzzle } as const;
function Portfolio() {
  const { data } = useSuspenseQuery(portfolioOptions()); const t = useT();
  const groups = [
    { title: t("pf.invest"), copy: t("pf.investCopy"), kinds: ["shares", "utt", "bonds", "crypto"] },
    { title: t("pf.build"), copy: t("pf.buildCopy"), kinds: ["project", "app", "extension"] },
  ];
  return <div className="container section page-enter"><div className="eyebrow mb-4">MR. KILELENI</div><h1 className="page-heading">{t("pf.heading")}</h1><p className="section-copy max-w-2xl">{t("pf.intro")}</p>
    {groups.map(g => { const items = data.filter(i => g.kinds.includes(i.kind)); return <section key={g.title} className="mt-12"><h2 className="section-title">{g.title}</h2><p className="section-copy">{g.copy}</p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-6">{items.map(i => { const Icon = icons[i.kind as keyof typeof icons] ?? Code2; return <article key={i.id} className="course-card">{i.image_url && <img src={i.image_url} alt="" className="course-cover" loading="lazy" />}<div className="p-5"><p className="text-primary text-xs mb-2 inline-flex items-center gap-1.5"><Icon size={14} />{t(`pf.kind.${i.kind}`)}</p><h3 className="course-title">{i.title}</h3><p className="text-sm text-muted-foreground mt-2 leading-6">{i.description}</p>{i.link_url && <a href={i.link_url} target="_blank" rel="noopener noreferrer" className="text-primary text-sm mt-4 inline-flex items-center gap-1">{t("pf.open")}<ArrowUpRight size={14} /></a>}</div></article>; })}</div>
      {items.length === 0 && <p className="section-copy">{t("pf.soon")}</p>}</section>; })}
    <p className="text-xs text-muted-foreground border-t mt-12 pt-5 max-w-2xl">{t("pf.disclaimer")} <Link to="/terms" className="text-primary">{t("legal.terms")}</Link></p></div>;
}
