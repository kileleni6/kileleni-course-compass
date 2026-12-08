import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/catalog";
export const Route = createFileRoute("/verify")({ head: () => pageHead("Verify a certificate", "Check that a Kileleni certificate is genuine."), component: Verify });
function Verify() {
  const [code, setCode] = useState(""); const navigate = Route.useNavigate();
  function submit(e: FormEvent) { e.preventDefault(); if (code.trim()) void navigate({ to: "/verify/$code", params: { code: code.trim().toUpperCase() } }); }
  return <div className="container section max-w-xl text-center page-enter"><ShieldCheck className="mx-auto text-primary mb-5" size={38} /><h1 className="page-heading">Verify a certificate</h1><p className="section-copy">Enter the certificate ID printed on the certificate.</p><form onSubmit={submit} className="flex gap-3 mt-8"><input aria-label="Certificate ID" className="field" placeholder="e.g. 3F9A1C27B0D4" value={code} onChange={e => setCode(e.target.value)} /><Button type="submit">Verify</Button></form></div>;
}
