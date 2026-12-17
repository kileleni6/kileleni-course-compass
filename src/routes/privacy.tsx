import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, CONTACT, Rich, legalUpdated } from "@/components/legal-page";
import { useI18n } from "@/lib/i18n";
import { translatedHead } from "@/lib/page-meta";

export const Route = createFileRoute("/privacy")({ head: () => translatedHead("legal.privacy", "privacy.meta"), component: Privacy });

function Privacy() {
  const { t, lang } = useI18n();
  const mail = <a className="text-primary" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>;
  return <LegalPage title={t("legal.privacy")} updated={legalUpdated(lang)}>
    <p>{t("privacy.intro")}</p>
    <h2>{t("privacy.collect.h")}</h2>
    <ul>
      <li>{t("privacy.collect.account")}</li>
      <li>{t("privacy.collect.study")}</li>
      <li>{t("privacy.collect.pay")}</li>
      <li>{t("privacy.collect.news")}</li>
    </ul>
    <h2>{t("privacy.who.h")}</h2>
    <ul>
      <li>{t("privacy.who.db")}</li>
      <li>{t("privacy.who.google")}</li>
      <li>{t("privacy.who.snippe")}</li>
      <li>{t("privacy.who.video")}</li>
      <li>{t("privacy.who.fonts")}</li>
      <li>{t("privacy.who.ads")}</li>
    </ul>
    <h2>{t("privacy.stats.h")}</h2>
    <p><Rich text={t("privacy.stats.p1")} parts={{ link: <a className="text-primary underline" href="https://lovable.dev/privacy" target="_blank" rel="noopener noreferrer">{t("privacy.stats.link")}</a> }} /></p>
    <p>{t("privacy.stats.p2")}</p>
    <p>{t("privacy.stats.p3")}</p>
    <p>{t("privacy.stats.p4")}</p>
    <h2>{t("privacy.ads.h")}</h2>
    <p><Rich text={t("privacy.ads.p")} parts={{ settings: <strong>{t("cookie.settings")}</strong>, link: <a className="text-primary underline" href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer">{t("privacy.ads.link")}</a> }} /></p>
    <h2>{t("privacy.cookies.h")}</h2>
    <p>{t("privacy.cookies.p1")}</p>
    <p>{t("privacy.cookies.p2")}</p>
    <h2>{t("privacy.rights.h")}</h2>
    <p><Rich text={t("privacy.rights.p")} parts={{ email: mail, phone: CONTACT.phone }} /></p>
  </LegalPage>;
}
