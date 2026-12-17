import { T, useI18n } from "@/lib/i18n";
import { Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Award, CheckCircle2, ClipboardList } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { claimCertificate, courseQuizzesOptions, myCertificatesOptions } from "@/lib/extras.functions";
export function CourseExtras({ courseId, allLessonsDone }: { courseId: string; allLessonsDone: boolean }) {
  const { t: tr, label: localLabel, price: localPrice, date: localDate, lang } = useI18n();

  const { data } = useQuery(courseQuizzesOptions(courseId)); const claim = useServerFn(claimCertificate); const client = useQueryClient(); const [busy, setBusy] = useState(false);
  if (!data) return null;
  const passed = (id: string) => data.attempts.some(a => a.quiz_id === id && a.passed);
  const best = (id: string) => Math.max(-1, ...data.attempts.filter(a => a.quiz_id === id).map(a => a.score));
  const ready = allLessonsDone && data.quizzes.every(q => passed(q.id));
  async function get() { setBusy(true); try { await claim({ data: { courseId } }); await Promise.all([client.invalidateQueries({ queryKey: ["quizzes", courseId] }), client.invalidateQueries({ queryKey: ["certificates"] })]); toast.success(tr("cert.ready")); } catch (e) { toast.error(e instanceof Error ? e.message : tr("cert.notReady")); } finally { setBusy(false); } }
  return <div className="border-t mt-9 pt-7">{data.quizzes.length > 0 && <><h3 className="font-bold mb-4 flex items-center gap-2"><ClipboardList size={18} className="text-primary" /><T k="cert.quizzes" /></h3><div className="space-y-3">{data.quizzes.map(q => { const b = best(q.id); return <div key={q.id} className="flex flex-wrap justify-between items-center gap-3 border rounded-md p-4"><div><p className="font-semibold text-sm flex items-center gap-2">{passed(q.id) && <CheckCircle2 size={16} className="text-primary" />}{q.title}</p><p className="text-xs text-muted-foreground">{tr("cert.passMark", { n: q.passing_score })}{q.time_limit_minutes ? ` · ${tr("common.min", { n: q.time_limit_minutes })}` : ""}{b >= 0 ? ` · ${tr("cert.best", { n: b })}` : ""}</p></div><Button asChild size="sm" variant={passed(q.id) ? "outline" : "default"}><Link to="/quiz/$quizId" params={{ quizId: q.id }}>{b >= 0 ? tr("quiz.retake") : tr("quiz.take")}</Link></Button></div>; })}</div></>}
  <div className="bg-secondary rounded-md p-5 mt-6 flex flex-wrap justify-between items-center gap-4"><div className="flex gap-3 items-center"><Award className="text-primary" /><div><p className="font-bold text-sm"><T k="cert.title" /></p><p className="text-xs text-muted-foreground">{data.certificate ? tr("cert.earned") : tr("cert.howto")}</p></div></div>{data.certificate ? <Button asChild><Link to="/verify/$code" params={{ code: data.certificate }}><T k="cert.view" /></Link></Button> : <Button disabled={!ready || busy} onClick={get}><T k="cert.get" /></Button>}</div></div>;
}
export function MyCertificates() {
  const { t: tr, date: localDate } = useI18n();
  const { data = [] } = useQuery(myCertificatesOptions());
  if (data.length === 0) return <div className="empty-state"><Award className="text-primary mx-auto mb-5" size={38} /><h2 className="text-xl font-bold"><T k="cert.none" /></h2><p className="text-sm text-muted-foreground mt-3"><T k="cert.noneCopy" /></p></div>;
  return <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">{data.map(c => <Link key={c.code} to="/verify/$code" params={{ code: c.code }} className="border rounded-md p-5 block"><Award className="text-primary mb-3" /><p className="font-bold">{c.course_title}</p><p className="text-xs text-muted-foreground mt-2">{tr("cert.issued", { date: localDate(c.issued_at), code: c.code })}</p></Link>)}</div>;
}
