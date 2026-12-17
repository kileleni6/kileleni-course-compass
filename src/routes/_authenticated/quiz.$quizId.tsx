import { T, useI18n } from "@/lib/i18n";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, Timer, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { quizOptions, submitQuiz } from "@/lib/extras.functions";
import { translatedHead } from "@/lib/page-meta";
export const Route = createFileRoute("/_authenticated/quiz/$quizId")({
  head: () => translatedHead("meta.quiz.t", "meta.quiz.d", true),
  loader: ({ context, params }) => context.queryClient.ensureQueryData(quizOptions(params.quizId)),
  errorComponent: () => <div className="container empty-state"><T k="quiz.enrollErr" /></div>,
  component: Quiz,
});
type Result = Awaited<ReturnType<typeof submitQuiz>>;
function Quiz() {
  const { t: tr, label: localLabel, price: localPrice, date: localDate, lang } = useI18n();

  const { quizId } = Route.useParams(); const { data } = useSuspenseQuery(quizOptions(quizId));
  const [answers, setAnswers] = useState<Record<string, string[]>>({}); const [result, setResult] = useState<Result | null>(null); const [busy, setBusy] = useState(false);
  const [left, setLeft] = useState<number | null>(data.quiz.time_limit_minutes ? data.quiz.time_limit_minutes * 60 : null);
  const submit = useServerFn(submitQuiz); const client = useQueryClient();
  async function send() { setBusy(true); try { const r = await submit({ data: { quizId, answers } }); setResult(r); await client.invalidateQueries({ queryKey: ["quizzes", data.quiz.course_id] }); } catch (e) { toast.error(e instanceof Error ? e.message : tr("quiz.submitErr")); } finally { setBusy(false); } }
  useEffect(() => { if (left === null || result) return; if (left <= 0) { void send(); return; } const t = setTimeout(() => setLeft(left - 1), 1000); return () => clearTimeout(t); }, [left, result]);
  function retake() { setAnswers({}); setResult(null); setLeft(data.quiz.time_limit_minutes ? data.quiz.time_limit_minutes * 60 : null); }
  const toggle = (id: string, value: string, multi: boolean) => setAnswers(a => { const cur = a[id] ?? []; return { ...a, [id]: multi ? (cur.includes(value) ? cur.filter(v => v !== value) : [...cur, value]) : [value] }; });
  return <div className="container section max-w-3xl page-enter"><Link to="/learn/$courseId" params={{ courseId: data.quiz.course_id }} className="text-xs text-primary inline-flex gap-2 items-center mb-7"><ArrowLeft size={14} /><T k="quiz.back" /></Link><div className="flex flex-wrap justify-between items-start gap-4"><div><div className="eyebrow">{tr("quiz.eyebrow", { n: data.quiz.passing_score })}</div><h1 className="page-heading mt-3">{data.quiz.title}</h1><p className="section-copy">{data.quiz.description}</p></div>{left !== null && !result && <div role="timer" className="flex items-center gap-2 font-bold"><Timer size={18} className="text-primary" />{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</div>}</div>
  {result && <div role="status" className="bg-secondary rounded-md p-6 mt-8"><h2 className="text-xl font-bold">{result.passed ? tr("quiz.passed") : tr("quiz.failed")} {tr("quiz.score", { n: result.score })}</h2><p className="text-sm text-muted-foreground mt-2">{result.passed ? tr("quiz.passedCopy") : tr("quiz.failedCopy")}</p><Button className="mt-4" variant="outline" onClick={retake}><T k="quiz.retake" /></Button></div>}
  <ol className="space-y-6 mt-8">{data.questions.map((q, i) => { const r = result?.results.find(x => x.id === q.id); const multi = q.kind === "multiple"; return <li key={q.id} className="border rounded-md p-5"><p className="font-semibold">{i + 1}. {q.prompt}</p>{q.kind === "short" ? <input aria-label={tr("quiz.answer", { n: i + 1 })} className="field mt-4" disabled={!!result} value={answers[q.id]?.[0] ?? ""} onChange={e => setAnswers(a => ({ ...a, [q.id]: [e.target.value] }))} /> : <div className="space-y-2 mt-4">{q.options.map(o => <label key={o} className="flex gap-3 items-center text-sm"><input type={multi ? "checkbox" : "radio"} name={q.id} disabled={!!result} checked={(answers[q.id] ?? []).includes(o)} onChange={() => toggle(q.id, o, multi)} />{o}</label>)}</div>}{r && <div className={`mt-4 text-sm flex gap-2 ${r.correct ? "text-primary" : "text-destructive"}`}>{r.correct ? <CheckCircle2 size={18} /> : <XCircle size={18} />}<span>{r.correct ? tr("quiz.correct") : tr("quiz.correctAnswer", { a: r.answers.join(", ") })} {r.explanation}</span></div>}</li>; })}</ol>
  {!result && <Button className="mt-8 w-full h-12" disabled={busy || data.questions.length === 0} onClick={send}>{busy ? tr("quiz.grading") : tr("quiz.submit")}</Button>}</div>;
}
