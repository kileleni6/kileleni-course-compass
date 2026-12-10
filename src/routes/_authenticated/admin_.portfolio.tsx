import { createFileRoute, Link } from "@tanstack/react-router";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState, type FormEvent } from "react";
import { ArrowLeft, Plus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { adminPortfolioOptions, deletePortfolioItem, portfolioKinds, savePortfolioItem } from "@/lib/portfolio.functions";
import { pageHead } from "@/lib/catalog";

export const Route = createFileRoute("/_authenticated/admin_/portfolio")({
  head: () => pageHead("Portfolio admin", "Manage portfolio items.", true),
  loader: ({ context }) => context.queryClient.ensureQueryData(adminPortfolioOptions()),
  errorComponent: () => <div className="container empty-state">Administrator access required.</div>,
  notFoundComponent: () => <div className="container empty-state">Not found.</div>,
  component: AdminPortfolio,
});
type Kind = (typeof portfolioKinds)[number];
type Form = { id?: string; kind: Kind; title: string; description: string; link_url: string; image_url: string; sort_order: number; published: boolean };
const labels: Record<Kind, string> = { shares: "Hisa (DSE)", utt: "UTT AMIS", bonds: "Hatifungani za Serikali", crypto: "Crypto", project: "Mradi / Website", app: "Mobile app", extension: "Extension" };
function AdminPortfolio() {
  const { data } = useSuspenseQuery(adminPortfolioOptions()); const client = useQueryClient();
  const save = useServerFn(savePortfolioItem); const del = useServerFn(deletePortfolioItem);
  const [form, setForm] = useState<Form | null>(null); const [busy, setBusy] = useState(false);
  async function run(fn: () => Promise<unknown>, msg: string) { setBusy(true); try { await fn(); await Promise.all([client.invalidateQueries({ queryKey: ["admin-portfolio"] }), client.invalidateQueries({ queryKey: ["portfolio"] })]); setForm(null); toast.success(msg); } catch (e) { toast.error(e instanceof Error ? e.message : "Couldn't save"); } finally { setBusy(false); } }
  function submit(e: FormEvent) { e.preventDefault(); if (form) void run(() => save({ data: form }), "Saved"); }
  return <div className="container section"><Link to="/admin" className="text-xs text-primary inline-flex gap-2 items-center mb-7"><ArrowLeft size={14} />Course studio</Link><div className="flex flex-wrap justify-between gap-4"><h1 className="page-heading">Portfolio.</h1><Button onClick={() => setForm({ kind: "project", title: "", description: "", link_url: "", image_url: "", sort_order: data.length + 1, published: true })}><Plus />Add item</Button></div>
    {form && <form onSubmit={submit} className="max-w-2xl grid sm:grid-cols-2 gap-5 mt-7 border rounded-md p-5">
      <label><span className="field-label">Type</span><select className="field" value={form.kind} onChange={e => { const k = portfolioKinds.find(x => x === e.target.value); if (k) setForm({ ...form, kind: k }); }}>{portfolioKinds.map(k => <option key={k} value={k}>{labels[k]}</option>)}</select></label>
      <label><span className="field-label">Title</span><input className="field" required minLength={2} value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} /></label>
      <label className="sm:col-span-2"><span className="field-label">Description</span><textarea className="field min-h-24" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></label>
      <label><span className="field-label">Link (store, website, GitHub)</span><input className="field" type="url" value={form.link_url} onChange={e => setForm({ ...form, link_url: e.target.value })} /></label>
      <label><span className="field-label">Image link</span><input className="field" type="url" value={form.image_url} onChange={e => setForm({ ...form, image_url: e.target.value })} /></label>
      <label><span className="field-label">Order</span><input className="field" type="number" value={form.sort_order} onChange={e => setForm({ ...form, sort_order: Number(e.target.value) })} /></label>
      <label className="flex gap-3 items-center text-sm self-end"><input type="checkbox" checked={form.published} onChange={e => setForm({ ...form, published: e.target.checked })} />Show publicly</label>
      <div className="flex gap-3 sm:col-span-2"><Button type="submit" disabled={busy}><Save />Save</Button><Button type="button" variant="outline" onClick={() => setForm(null)}>Cancel</Button></div></form>}
    <div className="space-y-3 mt-7">{data.map(i => <div key={i.id} className="border rounded-md p-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3"><div className="min-w-0"><strong className="text-sm">{i.title}</strong><p className="text-xs text-muted-foreground">{labels[i.kind as Kind] ?? i.kind}{i.published ? "" : " · hidden"}</p></div><div className="flex gap-2 shrink-0"><Button size="sm" variant="outline" onClick={() => setForm({ id: i.id, kind: i.kind as Kind, title: i.title, description: i.description, link_url: i.link_url ?? "", image_url: i.image_url ?? "", sort_order: i.sort_order, published: i.published })}>Edit</Button><Button size="icon" variant="ghost" aria-label={`Delete ${i.title}`} disabled={busy} onClick={() => void run(() => del({ data: { id: i.id } }), "Deleted")}><Trash2 /></Button></div></div>)}</div></div>;
}
