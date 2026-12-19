import { T, translate, useI18n } from "@/lib/i18n";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { ArrowRight, Check, Clock3, BarChart3, PlayCircle, BookOpen, ShieldCheck, ChevronDown, ChevronUp } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { courseOptions, enrollFree } from "@/lib/learning.functions";
import { MobileMoneyCheckout } from "@/components/mobile-money-checkout";
import { courseImage, duration, pageHead } from "@/lib/catalog";
import { canEnrollFree } from "@/lib/course-policy";
import { useSession } from "@/components/session";
import { CourseReviews } from "@/components/course-reviews";
export const Route = createFileRoute("/courses_/$slug")({ loader: ({ context, params }) => context.queryClient.ensureQueryData(courseOptions(params.slug)), head: ({ loaderData, params }) => {
  const course = loaderData?.course;
  const head = pageHead(course?.title ?? translate("sw", "course.unavailable"), course?.description ?? translate("sw", "meta.courses.d"), !course, `/courses/${encodeURIComponent(params.slug)}`);
  return { ...head, ...(course ? { scripts: [{ type: "application/ld+json", children: JSON.stringify({ "@context": "https://schema.org", "@type": "Course", name: course.title, description: course.description, url: `https://kileleni.net/courses/${encodeURIComponent(params.slug)}`, provider: { "@type": "Organization", name: "Kileleni", url: "https://kileleni.net" }, inLanguage: "sw", offers: { "@type": "Offer", price: course.price_cents / 100, priceCurrency: course.currency, category: course.price_cents ? "Paid" : "Free" } }) }] } : {}) };
}, component: CourseDetail });
function CourseDetail() {
  const { t: tr, label: localLabel, price: localPrice, date: localDate, lang } = useI18n();

  const { slug } = Route.useParams();
  const { data } = useSuspenseQuery(courseOptions(slug));
  const { user } = useSession();
  const navigate = Route.useNavigate();
  const enroll = useServerFn(enrollFree);
  const client = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  async function start() {
    if (!data) return;
    if (!user) { toast(tr("course.signinToast")); await navigate({ to: "/auth" }); return; }
    setBusy(true);
    try { await enroll({ data: { courseId: data.course.id } }); await client.invalidateQueries({ queryKey: ["dashboard"] }); await navigate({ to: "/learn/$courseId", params: { courseId: data.course.id } }); } catch(e) { toast.error(e instanceof Error ? e.message : tr("course.enrollErr")); } finally { setBusy(false); }
  }
  if (!data) return <div className="container empty-state"><h1 className="page-heading"><T k="course.unavailable" /></h1><Button asChild className="mt-6"><Link to="/courses" search={{}}><T k="nav.courses" /></Link></Button></div>;
  const { course, previews } = data;
  return <div className="page-enter"><section className="bg-secondary py-12"><div className="container"><div className="text-xs text-muted-foreground mb-7"><Link to="/courses" search={{}}><T k="course.crumb" /></Link> / {localLabel("cat", course.category)}</div><div className="eyebrow">{localLabel("cat", course.category)} · {localLabel("lvl", course.level)}</div><h1 className="page-heading max-w-3xl mt-4">{course.title}</h1><p className="text-muted-foreground max-w-2xl text-base leading-7 mt-5">{course.description}</p><div className="flex flex-wrap gap-5 text-xs mt-6"><span className="font-semibold">{tr("common.by", { name: course.instructor })}</span><span className="flex items-center gap-1.5"><Clock3 size={14} />{tr("course.hours", { d: duration(course.duration_minutes) })}</span><span className="flex items-center gap-1.5"><BarChart3 size={14} />{localLabel("lvl", course.level)}</span>{course.is_demo && <span><T k="course.sample" /></span>}</div></div></section><div className="container section grid md:grid-cols-[1fr_340px] gap-10"><div><h2 className="section-title"><T k="course.takeaway" /></h2><div className="grid sm:grid-cols-2 gap-5 mt-7">{course.objectives.map(o => <div className="flex gap-3 text-sm leading-6" key={o}><Check className="text-primary shrink-0 mt-1" size={17} />{o}</div>)}</div><div className="border-t mt-10 pt-8"><h2 className="section-title"><T k="course.inside" /></h2><p className="section-copy"><T k="course.insideCopy" /></p><div className="mt-6 border rounded-md overflow-hidden">{previews.map(p => <div key={p.id}><Button variant="ghost" className="w-full h-auto py-5 px-5 justify-between rounded-none" onClick={() => setPreview(preview === p.id ? null : p.id)}><span className="flex items-center gap-3 whitespace-normal text-left"><PlayCircle size={19} className="text-primary" />{p.title}</span><span className="flex items-center gap-3 shrink-0 text-xs text-primary"><T k="course.freePreview" />{preview === p.id ? <ChevronUp size={15} /> : <ChevronDown size={15} />}</span></Button>{preview === p.id && <div className="border-t p-6 bg-muted"><p className="lesson-text text-sm">{p.content}</p></div>}</div>)}{previews.length === 0 && <p className="p-5 text-sm text-muted-foreground"><T k="course.noPreview" /></p>}</div></div><CourseReviews courseId={course.id} /><div className="mt-10 border-t pt-8"><h2 className="text-xl font-bold"><T k="course.forMe" /></h2><p className="text-sm text-muted-foreground leading-7 mt-4">{course.level === "Beginner" ? tr("course.forBeginner") : tr("course.forOther")}</p></div></div><aside><div className="course-card"><img className="w-full aspect-[1.65] object-cover" src={courseImage(course.image_key)} alt={course.title} /><div className="p-6"><div className="flex items-center gap-3"><strong className="text-3xl">{localPrice(course.price_cents, course.currency)}</strong>{course.original_price_cents !== null && <del className="text-muted-foreground">{localPrice(course.original_price_cents, course.currency)}</del>}</div>{canEnrollFree(course) ? <Button className="w-full h-12 mt-6" onClick={start} disabled={busy}>{busy ? tr("course.enrolling") : tr("common.startFree")}<ArrowRight /></Button> : course.currency === "TZS" ? (user ? <MobileMoneyCheckout courseId={course.id} /> : <Button className="w-full h-12 mt-6" onClick={start}><T k="course.signinBuy" /><ArrowRight /></Button>) : <Button className="w-full h-12 mt-6" disabled><T k="common.soon" /></Button>}<div className="space-y-4 text-xs mt-6"><p className="flex gap-3 items-center"><BookOpen size={16} className="text-primary" /><T k="course.f1" /></p><p className="flex gap-3 items-center"><Clock3 size={16} className="text-primary" /><T k="course.f2" /></p><p className="flex gap-3 items-center"><ShieldCheck size={16} className="text-primary" /><T k="course.f3" /></p></div>{course.is_demo && <p className="text-[11px] text-muted-foreground border-t mt-6 pt-4 leading-5"><T k="course.demo" /></p>}</div></div></aside></div></div>;
}