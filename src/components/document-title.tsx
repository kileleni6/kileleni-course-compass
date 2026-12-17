import { useEffect } from "react";
import { useRouterState } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { metaForPath } from "@/lib/page-meta";

/** Keeps the browser title and description in the language the visitor selected. */
export function DocumentTitle() {
  const { t, lang } = useI18n();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  useEffect(() => {
    const keys = metaForPath(pathname);
    if (!keys) return;
    const title = t(keys[0]);
    const description = t(keys[1]);
    document.title = `${title} | Kileleni`;
    document.querySelector('meta[name="description"]')?.setAttribute("content", description);
    document.querySelector('meta[property="og:title"]')?.setAttribute("content", `${title} | Kileleni`);
    document.querySelector('meta[property="og:description"]')?.setAttribute("content", description);
  }, [pathname, lang, t]);
  return null;
}
