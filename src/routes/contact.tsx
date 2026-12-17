import { createFileRoute } from "@tanstack/react-router";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { LegalPage, CONTACT, legalUpdated } from "@/components/legal-page";
import { useI18n } from "@/lib/i18n";
import { translatedHead } from "@/lib/page-meta";

export const Route = createFileRoute("/contact")({ head: () => translatedHead("legal.contact", "contact.meta"), component: Contact });

function Contact() {
  const { t, lang } = useI18n();
  return <LegalPage title={t("legal.contact")} updated={legalUpdated(lang)}>
    <p>{t("contact.intro")}</p>
    <p className="flex gap-3 items-center"><Phone size={18} className="text-primary" /><a href={`tel:${CONTACT.phone}`}>{CONTACT.phone}</a></p>
    <p className="flex gap-3 items-center"><MessageCircle size={18} className="text-primary" /><a href={`https://wa.me/${CONTACT.phone.replace("+", "")}`} target="_blank" rel="noopener noreferrer">WhatsApp</a></p>
    <p className="flex gap-3 items-center"><Mail size={18} className="text-primary" /><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></p>
  </LegalPage>;
}
