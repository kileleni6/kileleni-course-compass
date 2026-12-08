import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { BookOpen, Printer, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { verifyOptions } from "@/lib/extras.functions";
import { pageHead } from "@/lib/catalog";
export const Route = createFileRoute("/verify_/$code")({
  loader: ({ context, params }) => context.queryClient.ensureQueryData(verifyOptions(params.code)),
  head: () => pageHead("Certificate", "A Kileleni certificate of completion.", true),
  errorComponent: () => <div className="container empty-state">We couldn't check this certificate right now.</div>,
  notFoundComponent: () => <div className="container empty-state">Certificate not found.</div>,
  component: Certificate,
});
function Certificate() {
  const { code } = Route.useParams(); const { data } = useSuspenseQuery(verifyOptions(code));
  if (!data) return <div className="container empty-state"><XCircle className="mx-auto text-destructive mb-4" size={36} /><h1 className="page-heading">No certificate found</h1><p className="section-copy">The ID “{code}” doesn't match any Kileleni certificate.</p><Button asChild className="mt-6"><Link to="/verify">Try another ID</Link></Button></div>;
  const url = typeof window === "undefined" ? "" : window.location.href;
  return <div className="container section page-enter"><div className="certificate mx-auto max-w-3xl border-4 border-double border-primary rounded-md p-10 text-center bg-card"><div className="brand justify-center"><span className="brand-symbol"><BookOpen size={21} /></span>Kileleni</div><p className="eyebrow mt-8">CERTIFICATE OF COMPLETION</p><p className="text-sm text-muted-foreground mt-6">This certifies that</p><h1 className="page-heading mt-2">{data.student_name}</h1><p className="text-sm text-muted-foreground mt-4">has successfully completed</p><h2 className="text-2xl font-bold mt-2">{data.course_title}</h2><div className="grid grid-cols-3 gap-4 mt-10 text-xs"><div><strong className="block">{new Date(data.issued_at).toLocaleDateString()}</strong>Date</div><div><strong className="block">{data.instructor}</strong>Instructor</div><div><strong className="block">{data.code}</strong>Certificate ID</div></div><p className="text-[11px] text-muted-foreground mt-8 break-all">Verified genuine at {url}</p></div><div className="text-center mt-6 print:hidden"><Button variant="outline" onClick={() => window.print()}><Printer />Print or save as PDF</Button></div></div>;
}
