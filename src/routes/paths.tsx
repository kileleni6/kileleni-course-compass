import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Route as RouteIcon } from "lucide-react";
import { storeOptions } from "@/lib/community.functions";
import { courseImage, duration, pageHead } from "@/lib/catalog";
export const Route = createFileRoute("/paths")({
  head: () => pageHead("Learning paths", "Guided sequences of Kileleni courses that take you from first steps to confident skills."),
  loader: ({ context }) => context.queryClient.ensureQueryData(storeOptions()),
  errorComponent: () => <div className="container empty-state">Learning paths couldn't load.</div>,
  notFoundComponent: () => <div className="container empty-state">Not found.</div>,
  component: Paths,
});
function Paths() {
  const { data } = useSuspenseQuery(storeOptions());
  return <div className="container section page-enter"><div className="eyebrow mb-4">LEARNING PATHS</div><h1 className="page-heading">A clear route to the summit.</h1><p className="section-copy">Follow courses in order, earn points and collect badges as you go.</p>
    <div className="space-y-10 mt-10">{data.paths.map(p => { const courses = p.course_ids.map(id => data.courses.find(c => c.id === id)).filter(c => c !== undefined); const total = courses.reduce((s, c) => s + c.duration_minutes, 0); return <section key={p.id} className="border rounded-md p-6"><h2 className="text-xl font-bold flex items-center gap-2"><RouteIcon className="text-primary" size={20} />{p.title}</h2><p className="text-sm text-muted-foreground mt-2">{p.description}</p><p className="text-xs text-muted-foreground mt-2">{courses.length} courses · {duration(total)}</p><ol className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">{courses.map((c, i) => <li key={c.id}><Link to="/courses/$slug" params={{ slug: c.slug }} className="block border rounded-md overflow-hidden"><img src={courseImage(c.image_key)} alt="" className="aspect-video w-full object-cover" loading="lazy" /><div className="p-4"><span className="text-xs text-primary font-bold">Step {i + 1} · {c.level}</span><h3 className="text-sm font-bold mt-1">{c.title}</h3></div></Link></li>)}</ol></section>; })}{data.paths.length === 0 && <div className="empty-state">Learning paths are coming soon.</div>}</div></div>;
}
