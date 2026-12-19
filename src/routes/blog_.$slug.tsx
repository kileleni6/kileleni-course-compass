import { T, useI18n } from "@/lib/i18n";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft, Share2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ArticleBody } from "@/components/article-body";
import { Comments } from "@/components/comments";
import { postOptions } from "@/lib/extras.functions";
import { courseImage, pageHead } from "@/lib/catalog";
import { translatedHead } from "@/lib/page-meta";
import { readingMinutes } from "@/lib/content";
export const Route = createFileRoute("/blog_/$slug")({
  loader: ({ context, params }) => context.queryClient.ensureQueryData(postOptions(params.slug)),
  head: ({ loaderData, params }) => {
    if (!loaderData) return translatedHead("meta.article.t", "meta.article.d", true);
    const post = loaderData.post;
    return { ...pageHead(post.title, post.seo_description || post.excerpt, false, `/blog/${encodeURIComponent(params.slug)}`, "article"), scripts: [{ type: "application/ld+json", children: JSON.stringify({ "@context": "https://schema.org", "@type": "BlogPosting", headline: post.title, description: post.seo_description || post.excerpt, datePublished: post.published_at, author: { "@type": "Person", name: post.author }, publisher: { "@type": "Organization", name: "Kileleni" }, mainEntityOfPage: `https://kileleni.net/blog/${encodeURIComponent(params.slug)}`, inLanguage: ["sw", "en"] }) }] };
  },
  errorComponent: () => <div className="container empty-state"><T k="common.loadErr" /></div>,
  notFoundComponent: () => <div className="container empty-state"><T k="blog.notFound" /></div>,
  component: Article,
});
const ADSENSE_URL = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1793997565767955";
function ArticleAds() {
  useEffect(() => {
    const script = document.createElement("script");
    script.src = ADSENSE_URL;
    script.async = true;
    script.crossOrigin = "anonymous";
    document.head.appendChild(script);
    return () => { script.remove(); };
  }, []);
  return null;
}
function Article() {
  const { t: tr, label: localLabel, price: localPrice, date: localDate, lang } = useI18n();

  const { slug } = Route.useParams(); const { data } = useSuspenseQuery(postOptions(slug));
  if (!data) return <div className="container empty-state"><h1 className="page-heading"><T k="blog.notFound" /></h1><Button asChild className="mt-6"><Link to="/blog" search={{}}><T k="blog.back" /></Link></Button></div>;
  const { post, related } = data;
  async function share() { const url = window.location.href; if (navigator.share) { await navigator.share({ title: post.title, url }).catch(() => undefined); } else { await navigator.clipboard.writeText(url); toast.success(tr("blog.copied")); } }
  return <article className="container section page-enter max-w-3xl"><ArticleAds /><Link to="/blog" search={{}} className="text-xs text-primary inline-flex gap-2 items-center mb-7"><ArrowLeft size={14} /><T k="blog.all" /></Link><div className="eyebrow">{localLabel("cat", post.category)}</div><h1 className="page-heading mt-3">{post.title}</h1><div className="flex flex-wrap items-center justify-between gap-3 mt-5 text-xs text-muted-foreground"><span>{tr("common.by", { name: post.author })} · {localDate(post.published_at)} · {tr("blog.minRead", { n: readingMinutes(post.content) })}</span><Button variant="outline" size="sm" onClick={share}><Share2 /><T k="blog.share" /></Button></div><img src={courseImage(post.image_key)} alt="" className="w-full aspect-[2] object-cover rounded-md my-8" /><ArticleBody text={post.content} />{post.tags.length > 0 && <div className="flex flex-wrap gap-2 mt-8">{post.tags.map(t => <span key={t} className="text-xs border rounded px-2 py-1">#{t}</span>)}</div>}{related.length > 0 && <div className="border-t mt-10 pt-8"><h2 className="section-title"><T k="blog.related" /></h2><div className="grid sm:grid-cols-3 gap-5 mt-5">{related.map(r => <Link key={r.slug} to="/blog/$slug" params={{ slug: r.slug }} className="border rounded-md p-4"><h3 className="font-bold text-sm">{r.title}</h3><p className="text-xs text-muted-foreground mt-2">{r.excerpt}</p></Link>)}</div></div>}<Comments type="post" targetId={post.id} title={tr("blog.comments")} /></article>;
}
