import { T, useI18n } from "@/lib/i18n";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { BookOpen, Printer, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { verifyOptions } from "@/lib/extras.functions";
import { pageHead } from "@/lib/catalog";
export const Route = createFileRoute("/verify_/$code")({
  loader: ({ context, params }) => context.queryClient.ensureQueryData(verifyOptions(params.code)),
  head: () => pageHead("Certificate", "A Kileleni certificate of completion.", true),
  errorComponent: () => <div className="container empty-state"><T k="verify.err" /></div>,
  notFoundComponent: () => <div className="container empty-state"><T k="verify.nfTitle" /></div>,
  component: Certificate,
});
function Certificate() {
  const { t: tr, label: localLabel, price: localPrice, date: localDate, lang } = useI18n();
  const { code } = Route.useParams(); const { data } = useSuspenseQuery(verifyOptions(code));
  if (!data) return <div className="container empty-state"><XCircle className="mx-auto text-destructive mb-4" size={36} /><h1 className="page-heading"><T k="verify.nfTitle" /></h1><p className="section-copy">{tr("verify.nfCopy", { code })}</p><Button asChild className="mt-6"><Link to="/verify"><T k="verify.tryAgain" /></Link></Button></div>;
  const url = typeof window === "undefined" ? "" : window.location.href;
  return <div className="container section page-enter"><div className="certificate mx-auto max-w-3xl border-4 border-double border-primary rounded-md p-10 text-center bg-card"><div className="brand justify-center"><span className="brand-symbol"><BookOpen size={21} /></span>Kileleni</div><p className="eyebrow mt-8"><T k="verify.eyebrow" /></p><p className="text-sm text-muted-foreground mt-6"><T k="verify.certifies" /></p><h1 className="page-heading mt-2">{data.student_name}</h1><p className="text-sm text-muted-foreground mt-4"><T k="verify.completed" /></p><h2 className="text-2xl font-bold mt-2">{data.course_title}</h2><div className="grid grid-cols-3 gap-4 mt-10 text-xs"><div><strong className="block">{localDate(data.issued_at)}</strong><T k="verify.date" /></div><div><strong className="block">{data.instructor}</strong><T k="verify.instructor" /></div><div><strong className="block">{data.code}</strong><T k="verify.label" /></div></div><p className="text-[11px] text-muted-foreground mt-8 break-all">{tr("verify.genuine", { url })}</p></div><div className="text-center mt-6 print:hidden"><Button variant="outline" onClick={() => window.print()}><Printer /><T k="verify.print" /></Button></div></div>;
}
