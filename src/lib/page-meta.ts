import { pageHead } from "./catalog";
import { translate, type Lang } from "./i18n";

/** Document title and description for the default language, used before the visitor's choice loads. */
export function translatedHead(titleKey: string, descriptionKey: string, privatePage = false, lang: Lang = "sw") {
  const path = Object.entries(exact).find(([, keys]) => keys[0] === titleKey)?.[0];
  // Search crawlers see both supported SEO languages; the selected UI language
  // still controls the browser title through DocumentTitle.
  const description = privatePage ? translate(lang, descriptionKey) : `${translate("sw", descriptionKey)} ${translate("en", descriptionKey)}`;
  return pageHead(translate(lang, titleKey), description, privatePage, path);
}

const exact: Record<string, [string, string]> = {
  "/": ["meta.home.t", "meta.home.d"],
  "/courses": ["meta.courses.t", "meta.courses.d"],
  "/paths": ["meta.paths.t", "meta.paths.d"],
  "/store": ["meta.store.t", "meta.store.d"],
  "/blog": ["meta.blog.t", "meta.blog.d"],
  "/about": ["meta.about.t", "meta.about.d"],
  "/portfolio": ["meta.portfolio.t", "meta.portfolio.d"],
  "/auth": ["meta.auth.t", "meta.auth.d"],
  "/verify": ["verify.title", "meta.verify.d"],
  "/contact": ["legal.contact", "contact.meta"],
  "/privacy": ["legal.privacy", "privacy.meta"],
  "/terms": ["legal.terms", "terms.meta"],
  "/refund": ["legal.refund", "refund.meta"],
  "/reset-password": ["meta.reset.t", "meta.reset.d"],
  "/dashboard": ["meta.dash.t", "meta.dash.d"],
};

export function metaForPath(pathname: string): [string, string] | null {
  if (exact[pathname]) return exact[pathname];
  if (pathname.startsWith("/learn/")) return ["meta.learn.t", "meta.learn.d"];
  if (pathname.startsWith("/quiz/")) return ["meta.quiz.t", "meta.quiz.d"];
  if (pathname.startsWith("/verify/")) return ["meta.cert.t", "meta.cert.d"];
  return null;
}
