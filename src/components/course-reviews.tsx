import { T, useI18n } from "@/lib/i18n";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState, type FormEvent } from "react";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useSession } from "./session";
import { reviewsOptions, saveReview } from "@/lib/extras.functions";
import { averageRating } from "@/lib/content";
function Stars({ value }: { value: number }) { const { t: tr } = useI18n(); return <span className="inline-flex" aria-label={tr("rev.stars", { n: value })}>{[1, 2, 3, 4, 5].map(i => <Star key={i} size={15} className={i <= Math.round(value) ? "fill-primary text-primary" : "text-muted-foreground"} />)}</span>; }
export function CourseReviews({ courseId }: { courseId: string }) {
  const { t: tr, label: localLabel, price: localPrice, date: localDate, lang } = useI18n();

  const { data = [] } = useQuery(reviewsOptions(courseId)); const { user } = useSession(); const client = useQueryClient(); const save = useServerFn(saveReview);
  const mine = data.find(r => r.user_id === user?.id);
  const [rating, setRating] = useState(5); const [comment, setComment] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent) { e.preventDefault(); setBusy(true); try { await save({ data: { courseId, rating, comment } }); await client.invalidateQueries({ queryKey: ["reviews", courseId] }); toast.success(tr("rev.thanks")); } catch (err) { toast.error(err instanceof Error ? err.message : tr("rev.err")); } finally { setBusy(false); } }
  const avg = averageRating(data.map(r => r.rating));
  return <div className="border-t mt-10 pt-8"><h2 className="section-title"><T k="rev.title" /></h2>{data.length > 0 ? <p className="flex items-center gap-2 text-sm mt-3"><strong className="text-2xl">{avg}</strong><Stars value={avg} /><span className="text-muted-foreground">{tr("rev.count", { n: data.length })}</span></p> : <p className="section-copy"><T k="rev.none" /></p>}
  {user && <form onSubmit={submit} className="border rounded-md p-5 mt-6"><p className="font-semibold text-sm mb-3">{mine ? tr("rev.update") : tr("rev.write")} <span className="text-xs text-muted-foreground font-normal"><T k="rev.only" /></span></p><div className="flex gap-1 mb-3">{[1, 2, 3, 4, 5].map(i => <button type="button" key={i} aria-label={tr("rev.stars", { n: i })} onClick={() => setRating(i)}><Star size={22} className={i <= rating ? "fill-primary text-primary" : "text-muted-foreground"} /></button>)}</div><textarea aria-label={tr("rev.label")} className="field min-h-24" maxLength={2000} placeholder={tr("rev.ph")} value={comment} onChange={e => setComment(e.target.value)} /><Button type="submit" className="mt-3" disabled={busy}><T k="rev.post" /></Button></form>}
  <div className="space-y-5 mt-6">{data.map(r => <div key={r.user_id} className="border-b pb-4"><div className="flex items-center gap-3"><strong className="text-sm">{r.reviewer_name}</strong><Stars value={r.rating} /></div>{r.comment && <p className="text-sm text-muted-foreground mt-2">{r.comment}</p>}</div>)}</div></div>;
}
