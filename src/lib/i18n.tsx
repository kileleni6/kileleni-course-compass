import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import en from "./locales/en";
import sw from "./locales/sw";
import { formatPrice } from "./catalog";

export const languages = [
  { code: "sw", label: "Kiswahili" }, { code: "en", label: "English" }, { code: "fr", label: "Français" }, { code: "ar", label: "العربية" },
  { code: "pt", label: "Português" }, { code: "es", label: "Español" }, { code: "de", label: "Deutsch" }, { code: "zh", label: "中文" },
] as const;
export type Lang = (typeof languages)[number]["code"];
type Dict = Record<string, string>;
type Vars = Record<string, string | number>;
// Swahili and English ship with every page; the other six load only when a visitor picks them.
const dicts: Partial<Record<Lang, Dict>> = { sw, en };
const loaders: Partial<Record<Lang, () => Promise<{ default: Dict }>>> = {
  fr: () => import("./locales/fr"), ar: () => import("./locales/ar"), pt: () => import("./locales/pt"),
  es: () => import("./locales/es"), de: () => import("./locales/de"), zh: () => import("./locales/zh"),
};
export async function loadLanguage(lang: Lang) { const load = loaders[lang]; if (!dicts[lang] && load) dicts[lang] = (await load()).default; }
/** Looks up a phrase: chosen language, then English; {name} markers are filled from vars. */
export function translate(lang: Lang, key: string, vars?: Vars) {
  let text = dicts[lang]?.[key] ?? en[key] ?? key;
  if (vars) for (const [name, value] of Object.entries(vars)) text = text.split(`{${name}}`).join(String(value));
  return text;
}

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({ lang: "sw", setLang: () => {} });
export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("sw");
  const [, setLoaded] = useState(0);
  useEffect(() => { const saved = localStorage.getItem("kileleni-lang"); const found = languages.find(l => l.code === saved); if (found) setLangState(found.code); }, []);
  useEffect(() => { let active = true; document.documentElement.lang = lang; document.documentElement.dir = lang === "ar" ? "rtl" : "ltr"; void loadLanguage(lang).then(() => { if (active) setLoaded(n => n + 1); }); return () => { active = false; }; }, [lang]);
  const setLang = (l: Lang) => { setLangState(l); localStorage.setItem("kileleni-lang", l); };
  return <Ctx.Provider value={{ lang, setLang }}>{children}</Ctx.Provider>;
}
export const useLang = () => useContext(Ctx);
export function useT() { const { lang } = useLang(); return (key: string, vars?: Vars) => translate(lang, key, vars); }
/** Phrases plus helpers for stored values: label() translates a category or level name, falling back to the name itself. */
export function useI18n() {
  const { lang } = useLang(); const t = useT();
  const label = (group: string, value: string) => { const key = `${group}.${value}`; const text = t(key); return text === key ? value : text; };
  const price = (cents: number, currency?: string) => cents === 0 ? t("common.free") : formatPrice(cents, currency);
  const date = (value: string) => new Date(value).toLocaleDateString(lang);
  return { t, lang, label, price, date };
}
/** A phrase as an element, for places that cannot call a hook. */
export function T({ k }: { k: string }) { return <>{useT()(k)}</>; }
