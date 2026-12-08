import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Search, Clock3 } from "lucide-react";
import { postsOptions } from "@/lib/extras.functions";
import { courseImage, pageHead } from "@/lib/catalog";
import { readingMinutes } from "@/lib/content";
type S = { q?: string | undefined; category?: string | undefined };
export const Route = createFileRoute("/blog")({
  validateSearch: (s: Record<string, unknown>): S => ({ ...(typeof s["q"] === "string" ? { q: s["q"] } : {}), ...(typeof s["category"] === "string" ? { category: s["category"] } : {}) }),
  head: () => pageHead("Blog", "Ideas, guides and stories to help you keep learning."),
  loader: ({ context }) => context.queryClient.ensureQueryData(postsOptions()),
  errorComponent: () => <div className="container empty-state">The blog couldn't load. Please try again.</div>,
  notFoundComponent: () => <div className="container empty-state">Not found.</div>,
  component: Blog,
});
function Blog() {
  const { data } = useSuspenseQuery(postsOptions()); const search = Route.useSearch(); const navigate = Route.useNavigate();
  const categories = [...new Set(data.map(p => p.category))];
  const posts = data.filter(p => (!search.category || p.category === search.category) && (!search.q || `${p.title} ${p.excerpt} ${p.tags.join(" ")}`.toLowerCase().includes(search.q.toLowerCase())));
  return <div className="container section page-enter"><div className="eyebrow mb-4">THE KILELENI JOURNAL</div><h1 className="page-heading">Ideas for curious minds.</h1><div className="flex flex-wrap gap-3 mt-8 items-center"><label className="relative flex-1 min-w-60"><Search size={16} className="absolute left-3 top-3.5 text-muted-foreground" /><input aria-label="Search articles" className="field pl-9" placeholder="Search articles" value={search.q ?? ""} onChange={e => void navigate({ search: { ...search, q: e.target.value || undefined }, replace: true })} /></label><select aria-label="Category" className="field w-auto" value={search.category ?? ""} onChange={e => void navigate({ search: { ...search, category: e.target.value || undefined }, replace: true })}><option value="">All categories</option>{categories.map(c => <option key={c}>{c}</option>)}</select></div>
  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mt-9">{posts.map(p => <Link key={p.id} to="/blog/$slug" params={{ slug: p.slug }} className="course-card block"><img src={courseImage(p.image_key)} alt="" className="course-cover" /><div className="p-5"><p className="text-primary text-xs mb-2">{p.category}</p><h2 className="course-title">{p.title}</h2><p className="text-sm text-muted-foreground mt-2">{p.excerpt}</p><p className="course-meta mt-4"><span><Clock3 size={13} />{readingMinutes(p.content)} min read</span><span>{new Date(p.published_at).toLocaleDateString()}</span></p></div></Link>)}</div>
  {posts.length === 0 && <div className="empty-state">No articles match your search yet.</div>}</div>;
}
