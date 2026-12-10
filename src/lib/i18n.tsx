import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export const languages = [
  { code: "sw", label: "Kiswahili" }, { code: "en", label: "English" }, { code: "fr", label: "Français" }, { code: "ar", label: "العربية" },
  { code: "pt", label: "Português" }, { code: "es", label: "Español" }, { code: "de", label: "Deutsch" }, { code: "zh", label: "中文" },
] as const;
export type Lang = (typeof languages)[number]["code"];
type Dict = Record<string, string>;
const en: Dict = { "nav.courses": "Explore courses", "nav.paths": "Paths", "nav.store": "Store", "nav.blog": "Blog", "nav.about": "Our story", "nav.learning": "My learning", "nav.classroom": "My classroom", "nav.login": "Log in", "nav.start": "Get started", "nav.verify": "Verify a certificate", "footer.tag": "A little curiosity. A world of possibility.", "lang": "Language",
  "pay.name": "Your full name", "pay.phone": "Mobile money number", "pay.button": "Pay with mobile money", "pay.sent": "Check your phone and enter your PIN to approve.", "pay.approve": "We sent a payment request to your phone. Approve it with your PIN, then press the button below.", "pay.check": "I have paid — open my course", "pay.done": "Payment received. Welcome to your course!", "pay.pending": "Still waiting for your approval. Try again in a moment.", "pay.failed": "The payment did not go through. Please try again." };
const dicts: Record<Lang, Dict> = {
  en,
  sw: { "nav.courses": "Gundua kozi", "nav.paths": "Njia za kujifunza", "nav.store": "Duka", "nav.blog": "Blogu", "nav.about": "Hadithi yetu", "nav.learning": "Masomo yangu", "nav.classroom": "Darasa langu", "nav.login": "Ingia", "nav.start": "Anza sasa", "nav.verify": "Thibitisha cheti", "footer.tag": "Udadisi kidogo. Ulimwengu wa fursa.", "lang": "Lugha",
    "pay.name": "Jina lako kamili", "pay.phone": "Namba ya pesa ya simu", "pay.button": "Lipa kwa pesa ya simu", "pay.sent": "Angalia simu yako na uweke PIN kuthibitisha.", "pay.approve": "Tumetuma ombi la malipo kwenye simu yako. Thibitisha kwa PIN, kisha bonyeza kitufe hapa chini.", "pay.check": "Nimelipa — fungua kozi yangu", "pay.done": "Malipo yamepokelewa. Karibu kwenye kozi yako!", "pay.pending": "Bado tunasubiri uthibitisho wako. Jaribu tena baada ya muda mfupi.", "pay.failed": "Malipo hayakufanikiwa. Tafadhali jaribu tena." },
  fr: { "nav.courses": "Explorer les cours", "nav.paths": "Parcours", "nav.store": "Boutique", "nav.blog": "Blog", "nav.about": "Notre histoire", "nav.learning": "Mon apprentissage", "nav.classroom": "Ma classe", "nav.login": "Connexion", "nav.start": "Commencer", "nav.verify": "Vérifier un certificat", "footer.tag": "Un peu de curiosité. Un monde de possibilités.", "lang": "Langue" },
  ar: { "nav.courses": "استكشف الدورات", "nav.paths": "المسارات", "nav.store": "المتجر", "nav.blog": "المدونة", "nav.about": "قصتنا", "nav.learning": "تعلّمي", "nav.classroom": "فصلي", "nav.login": "تسجيل الدخول", "nav.start": "ابدأ الآن", "nav.verify": "التحقق من شهادة", "footer.tag": "قليل من الفضول. عالم من الإمكانيات.", "lang": "اللغة" },
  pt: { "nav.courses": "Explorar cursos", "nav.paths": "Trilhas", "nav.store": "Loja", "nav.blog": "Blog", "nav.about": "Nossa história", "nav.learning": "Meu aprendizado", "nav.classroom": "Minha sala", "nav.login": "Entrar", "nav.start": "Começar", "nav.verify": "Verificar certificado", "footer.tag": "Um pouco de curiosidade. Um mundo de possibilidades.", "lang": "Idioma" },
  es: { "nav.courses": "Explorar cursos", "nav.paths": "Rutas", "nav.store": "Tienda", "nav.blog": "Blog", "nav.about": "Nuestra historia", "nav.learning": "Mi aprendizaje", "nav.classroom": "Mi aula", "nav.login": "Iniciar sesión", "nav.start": "Empezar", "nav.verify": "Verificar certificado", "footer.tag": "Un poco de curiosidad. Un mundo de posibilidades.", "lang": "Idioma" },
  de: { "nav.courses": "Kurse entdecken", "nav.paths": "Lernpfade", "nav.store": "Shop", "nav.blog": "Blog", "nav.about": "Unsere Geschichte", "nav.learning": "Mein Lernen", "nav.classroom": "Mein Klassenzimmer", "nav.login": "Anmelden", "nav.start": "Loslegen", "nav.verify": "Zertifikat prüfen", "footer.tag": "Ein wenig Neugier. Eine Welt voller Möglichkeiten.", "lang": "Sprache" },
  zh: { "nav.courses": "浏览课程", "nav.paths": "学习路径", "nav.store": "商店", "nav.blog": "博客", "nav.about": "我们的故事", "nav.learning": "我的学习", "nav.classroom": "我的教室", "nav.login": "登录", "nav.start": "开始", "nav.verify": "验证证书", "footer.tag": "一点好奇心，无限可能。", "lang": "语言" },
};
/** Looks up a phrase: chosen language, then English. */
export const translate = (lang: Lang, key: string) => dicts[lang][key] ?? en[key] ?? key;

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({ lang: "sw", setLang: () => {} });
export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("sw");
  useEffect(() => { const saved = localStorage.getItem("kileleni-lang"); const found = languages.find(l => l.code === saved); if (found) setLangState(found.code); }, []);
  useEffect(() => { document.documentElement.lang = lang; document.documentElement.dir = lang === "ar" ? "rtl" : "ltr"; }, [lang]);
  const setLang = (l: Lang) => { setLangState(l); localStorage.setItem("kileleni-lang", l); };
  return <Ctx.Provider value={{ lang, setLang }}>{children}</Ctx.Provider>;
}
export const useLang = () => useContext(Ctx);
export function useT() { const { lang } = useLang(); return (key: string) => translate(lang, key); }
