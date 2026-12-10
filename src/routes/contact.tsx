import { createFileRoute } from "@tanstack/react-router";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { LegalPage, CONTACT } from "@/components/legal-page";
import { pageHead } from "@/lib/catalog";
export const Route = createFileRoute("/contact")({ head: () => pageHead("Wasiliana nasi", "Wasiliana na Kileleni kwa simu, WhatsApp au barua pepe."), component: Contact });
function Contact() { return <LegalPage title="Wasiliana nasi" updated="10 Desemba 2026">
  <p>Tuko tayari kukusaidia kuhusu kozi, malipo au akaunti yako.</p>
  <p className="flex gap-3 items-center"><Phone size={18} className="text-primary" /><a href={`tel:${CONTACT.phone}`}>{CONTACT.phone}</a></p>
  <p className="flex gap-3 items-center"><MessageCircle size={18} className="text-primary" /><a href={`https://wa.me/${CONTACT.phone.replace("+", "")}`} target="_blank" rel="noopener noreferrer">WhatsApp</a></p>
  <p className="flex gap-3 items-center"><Mail size={18} className="text-primary" /><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></p>
</LegalPage>; }
