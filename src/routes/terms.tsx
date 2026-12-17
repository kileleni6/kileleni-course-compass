import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, CONTACT, Rich, legalUpdated } from "@/components/legal-page";
import { useI18n } from "@/lib/i18n";
import { translatedHead } from "@/lib/page-meta";

export const Route = createFileRoute("/terms")({ head: () => translatedHead("legal.terms", "terms.meta"), component: Terms });

function Terms() {
  const { t, lang } = useI18n();
  return <LegalPage title={t("legal.terms")} updated={legalUpdated(lang)}>
    <p>{t("terms.intro")}</p>
    <h2>{t("terms.account.h")}</h2><p>{t("terms.account.p")}</p>
    <h2>{t("terms.content.h")}</h2><p>{t("terms.content.p")}</p>
    <h2>{t("terms.pay.h")}</h2><p><Rich text={t("terms.pay.p")} parts={{ link: <a className="text-primary" href="/refund">{t("legal.refund")}</a> }} /></p>
    <h2>{t("terms.advice.h")}</h2><p>{t("terms.advice.p")}</p>
    <h2>{t("terms.conduct.h")}</h2><p>{t("terms.conduct.p")}</p>
    <h2>{t("terms.contact.h")}</h2><p>{CONTACT.phone} · <a className="text-primary" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></p>
  </LegalPage>;
}
