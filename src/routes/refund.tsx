import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, CONTACT, Rich, legalUpdated } from "@/components/legal-page";
import { useI18n } from "@/lib/i18n";
import { translatedHead } from "@/lib/page-meta";

export const Route = createFileRoute("/refund")({ head: () => translatedHead("legal.refund", "refund.meta"), component: Refund });

function Refund() {
  const { t, lang } = useI18n();
  const mail = <a className="text-primary" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>;
  return <LegalPage title={t("legal.refund")} updated={legalUpdated(lang)}>
    <h2>{t("refund.courses.h")}</h2><p>{t("refund.courses.p")}</p>
    <h2>{t("refund.ebooks.h")}</h2><p>{t("refund.ebooks.p")}</p>
    <h2>{t("refund.double.h")}</h2><p>{t("refund.double.p")}</p>
    <h2>{t("refund.how.h")}</h2><p><Rich text={t("refund.how.p")} parts={{ email: mail, phone: CONTACT.phone }} /></p>
  </LegalPage>;
}
