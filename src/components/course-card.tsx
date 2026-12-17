import { T, useI18n } from "@/lib/i18n";
import { Link } from "@tanstack/react-router";
import { Clock3, BarChart3, ArrowUpRight, Bookmark } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { courseImage, duration, formatPrice, type Course } from "@/lib/catalog";
import { toggleWishlist } from "@/lib/learning.functions";
import { useSession } from "./session";

export function CourseCard({ course }: { course: Course }) {
  const { t: tr, label: localLabel, price: localPrice, date: localDate, lang } = useI18n();

  const { user } = useSession();
  const save = useServerFn(toggleWishlist);
  const client = useQueryClient();
  async function bookmark() {
    if (!user) { toast(tr("card.signin")); return; }
    try { const result = await save({ data: { courseId: course.id } }); toast.success(result.saved ? tr("card.saved") : tr("card.removed")); await client.invalidateQueries({ queryKey: ["dashboard"] }); } catch (e) { toast.error(e instanceof Error ? e.message : tr("card.err")); }
  }
  return <article className="course-card"><div className="relative"><Link to="/courses/$slug" params={{ slug: course.slug }}><img src={courseImage(course.image_key)} alt={course.title} className="course-cover" loading="lazy" /></Link><span className="course-badge">{course.price_cents === 0 ? tr("card.free") : tr("card.featured")}</span><Button variant="secondary" size="icon" className="absolute top-3 right-3 h-7 w-7" aria-label={`${tr("card.save")}: ${course.title}`} title={tr("card.save")} onClick={bookmark}><Bookmark className="size-3.5" /></Button></div><div className="p-4"><p className="text-primary text-[10px] font-bold uppercase mb-2">{localLabel("cat", course.category)}</p><Link to="/courses/$slug" params={{ slug: course.slug }}><h3 className="course-title">{course.title}</h3></Link><p className="text-xs text-muted-foreground mt-2">{course.instructor}</p><div className="course-meta mt-4"><span><Clock3 size={12} />{duration(course.duration_minutes)}</span><span><BarChart3 size={12} />{localLabel("lvl", course.level)}</span><span className="ml-auto"><T k="common.sample" /></span></div><div className="border-t mt-4 pt-3 flex items-center justify-between"><div className="flex items-center gap-2"><strong className="text-lg">{localPrice(course.price_cents, course.currency)}</strong>{course.original_price_cents !== null && <del className="text-xs text-muted-foreground">{localPrice(course.original_price_cents, course.currency)}</del>}</div><Button asChild variant="ghost" size="icon" className="h-7 w-7"><Link to="/courses/$slug" params={{ slug: course.slug }} aria-label={`${tr("card.view")}: ${course.title}`}><ArrowUpRight /></Link></Button></div></div></article>;
}