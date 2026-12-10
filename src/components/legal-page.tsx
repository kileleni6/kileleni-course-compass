import type { ReactNode } from "react";
export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return <div className="container section page-enter max-w-3xl"><div className="eyebrow mb-4">KILELENI</div><h1 className="page-heading">{title}</h1><p className="text-xs text-muted-foreground mt-3">Ilisasishwa: {updated}</p><div className="legal-body mt-8 space-y-4 text-sm leading-7 [&_h2]:text-lg [&_h2]:font-bold [&_h2]:mt-8 [&_ul]:list-disc [&_ul]:pl-5">{children}</div></div>;
}
export const CONTACT = { phone: "+255758477600", email: "help@killeni.net" };
