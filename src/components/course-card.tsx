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
  const { user } = useSession();
  const save = useServerFn(toggleWishlist);
  const client = useQueryClient();
  async function bookmark() {
    if (!user) { toast("Sign in to save courses to your wishlist."); return; }
    try { const result = await save({ data: { courseId: course.id } }); toast.success(result.saved ? "Course saved" : "Course removed from saved courses"); await client.invalidateQueries({ queryKey: ["dashboard"] }); } catch (e) { toast.error(e instanceof Error ? e.message : "Unable to save course"); }
  }
  return <article className="course-card"><div className="relative"><Link to="/courses/$slug" params={{ slug: course.slug }}><img src={courseImage(course.image_key)} alt={course.title} className="course-cover" loading="lazy" /></Link><span className="course-badge">{course.price_cents === 0 ? "FREE COURSE" : "FEATURED"}</span><Button variant="secondary" size="icon" className="absolute top-3 right-3 h-7 w-7" aria-label={`Save ${course.title}`} title="Save course" onClick={bookmark}><Bookmark className="size-3.5" /></Button></div><div className="p-4"><p className="text-primary text-[10px] font-bold uppercase mb-2">{course.category}</p><Link to="/courses/$slug" params={{ slug: course.slug }}><h3 className="course-title">{course.title}</h3></Link><p className="text-xs text-muted-foreground mt-2">{course.instructor}</p><div className="course-meta mt-4"><span><Clock3 size={12} />{duration(course.duration_minutes)}</span><span><BarChart3 size={12} />{course.level}</span><span className="ml-auto">Sample</span></div><div className="border-t mt-4 pt-3 flex items-center justify-between"><div className="flex items-center gap-2"><strong className="text-lg">{formatPrice(course.price_cents, course.currency)}</strong>{course.original_price_cents !== null && <del className="text-xs text-muted-foreground">{formatPrice(course.original_price_cents, course.currency)}</del>}</div><Button asChild variant="ghost" size="icon" className="h-7 w-7"><Link to="/courses/$slug" params={{ slug: course.slug }} aria-label={`View ${course.title}`}><ArrowUpRight /></Link></Button></div></div></article>;
}