import { Fragment, type ReactNode } from "react";
import { useT } from "@/lib/i18n";
export function legalUpdated(lang: string) {
  return new Date(2026, 11, 10).toLocaleDateString(lang, { day: "numeric", month: "long", year: "numeric" });
}
/** Replaces {name} markers with links or other elements, keeping the sentence in each language. */
export function Rich({ text, parts }: { text: string; parts?: Record<string, ReactNode> }) {
  const chunks: ReactNode[] = [];
  const re = /\{(\w+)\}/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let index = 0;
  while ((match = re.exec(text))) {
    if (match.index > last) chunks.push(text.slice(last, match.index));
    chunks.push(<Fragment key={`${match[1]}-${index++}`}>{parts?.[match[1] ?? ""] ?? match[0]}</Fragment>);
    last = match.index + match[0].length;
  }
  if (last < text.length) chunks.push(text.slice(last));
  return <>{chunks}</>;
}
export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  const tr = useT();
  return <div className="container section page-enter max-w-3xl"><div className="eyebrow mb-4">KILELENI</div><h1 className="page-heading">{title}</h1><p className="text-xs text-muted-foreground mt-3">{tr("legal.updated", { date: updated })}</p><div className="legal-body mt-8 space-y-4 text-sm leading-7 [&_h2]:text-lg [&_h2]:font-bold [&_h2]:mt-8 [&_ul]:list-disc [&_ul]:pl-5">{children}</div></div>;
}
export const CONTACT = { phone: "+255758477600", email: "help@killeni.net" };
