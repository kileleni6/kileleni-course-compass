import { T, useI18n } from "@/lib/i18n";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState, type FormEvent } from "react";
import { Download, Package, Tag } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useSession } from "@/components/session";
import { checkCoupon, claimProduct, getDownload, myProductsOptions, storeOptions } from "@/lib/community.functions";
import { courseImage, formatPrice, pageHead } from "@/lib/catalog";
import { discountedCents } from "@/lib/growth";
export const Route = createFileRoute("/store")({
  head: () => pageHead("Store", "Downloadable study resources and course bundles from Kileleni."),
  loader: ({ context }) => context.queryClient.ensureQueryData(storeOptions()),
  errorComponent: () => <div className="container empty-state"><T k="common.loadErr" /></div>,
  notFoundComponent: () => <div className="container empty-state"><T k="common.notFound" /></div>,
  component: Store,
});
function Store() {
  const { t: tr, label: localLabel, price: localPrice, date: localDate, lang } = useI18n();

  const { data } = useSuspenseQuery(storeOptions()); const { user } = useSession(); const client = useQueryClient();
  const { data: owned = [] } = useQuery({ ...myProductsOptions(), enabled: !!user });
  const claim = useServerFn(claimProduct); const download = useServerFn(getDownload); const coupon = useServerFn(checkCoupon);
  const [code, setCode] = useState(""); const [percent, setPercent] = useState<number | null>(null); const [busy, setBusy] = useState<string | null>(null);
  async function doClaim(id: string) { setBusy(id); try { await claim({ data: { productId: id } }); await Promise.all([client.invalidateQueries({ queryKey: ["my-products"] }), client.invalidateQueries({ queryKey: ["dashboard"] })]); toast.success(tr("store.claimed")); } catch (e) { toast.error(e instanceof Error ? e.message : tr("store.err")); } finally { setBusy(null); } }
  async function doDownload(id: string) { setBusy(id); try { const { url } = await download({ data: { productId: id } }); window.open(url, "_blank", "noopener"); } catch (e) { toast.error(e instanceof Error ? e.message : tr("store.err")); } finally { setBusy(null); } }
  async function apply(e: FormEvent) { e.preventDefault(); try { const r = await coupon({ data: { code } }); setPercent(r.percent); if (r.percent) toast.success(tr("store.applied", { n: r.percent })); else toast.error(tr("store.invalid")); } catch { toast.error(tr("store.loginCoupon")); } }
  const courseTitle = (id: string) => data.courses.find(c => c.id === id)?.title;
  return <div className="container section page-enter"><div className="eyebrow mb-4"><T k="store.eyebrow" /></div><h1 className="page-heading"><T k="store.title" /></h1><p className="section-copy"><T k="store.copy" /></p>
    <form onSubmit={apply} className="flex flex-wrap gap-3 mt-7 max-w-md"><label htmlFor="coupon" className="sr-only"><T k="store.coupon" /></label><input id="coupon" className="field flex-1 min-w-0" placeholder={tr("store.coupon")} value={code} onChange={e => setCode(e.target.value)} /><Button type="submit" variant="outline" disabled={!code.trim()}><Tag /><T k="store.apply" /></Button></form>
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mt-9">{data.products.map(p => { const mine = owned.includes(p.id); const price = discountedCents(p.price_cents, percent); return <article key={p.id} className="course-card"><img src={courseImage(p.image_key)} alt="" className="course-cover" loading="lazy" /><div className="p-5"><p className="text-primary text-xs mb-2 inline-flex items-center gap-1">{p.kind === "bundle" ? <><Package size={13} /><T k="store.bundle" /></> : <><Download size={13} /><T k="store.download" /></>}</p><h2 className="course-title">{p.title}</h2><p className="text-sm text-muted-foreground mt-2">{p.description}</p>{p.kind === "bundle" && <ul className="text-xs text-muted-foreground mt-3 list-disc pl-4">{p.course_ids.map(id => courseTitle(id) && <li key={id}>{courseTitle(id)}</li>)}</ul>}<p className="mt-4 font-bold">{price !== p.price_cents && <s className="text-muted-foreground font-normal mr-2">{localPrice(p.price_cents)}</s>}{localPrice(price)}</p>
      {!user ? <Button asChild className="mt-4 w-full"><Link to="/auth"><T k="store.login" /></Link></Button> : mine ? (p.kind === "download" ? <Button className="mt-4 w-full" disabled={busy === p.id} onClick={() => doDownload(p.id)}><Download /><T k="store.download" /></Button> : <Button asChild variant="outline" className="mt-4 w-full"><Link to="/dashboard"><T k="store.classroom" /></Link></Button>) : p.price_cents === 0 ? <Button className="mt-4 w-full" disabled={busy === p.id} onClick={() => doClaim(p.id)}><T k="store.getFree" /></Button> : <Button className="mt-4 w-full" disabled><T k="common.soon" /></Button>}</div></article>; })}</div>
    {data.products.length === 0 && <div className="empty-state"><T k="store.empty" /></div>}</div>;
}
