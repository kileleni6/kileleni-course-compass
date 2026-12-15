import { describe, expect, it } from "vitest";
import { languages, loadLanguage, translate } from "@/lib/i18n";
import en from "@/lib/locales/en";
import sw from "@/lib/locales/sw";
import fr from "@/lib/locales/fr";
import ar from "@/lib/locales/ar";
import pt from "@/lib/locales/pt";
import es from "@/lib/locales/es";
import de from "@/lib/locales/de";
import zh from "@/lib/locales/zh";
describe("languages", () => {
  it("offers 8 languages, Swahili first and English second", () => { expect(languages).toHaveLength(8); expect(languages[0]?.code).toBe("sw"); expect(languages[1]?.code).toBe("en"); });
  it("falls back to English until a language has loaded, then uses it", async () => { expect(translate("fr", "nav.login")).toBe("Log in"); await loadLanguage("fr"); expect(translate("fr", "nav.login")).toBe("Connexion"); expect(translate("sw", "nav.login")).toBe("Ingia"); });
  it("fills in the values a phrase asks for", () => { expect(translate("en", "dash.lessonsDone", { done: 2, total: 5 })).toBe("2 of 5 lessons complete"); });
  it("has every phrase, with the same markers, in all 8 languages", () => {
    const marks = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join();
    for (const [code, dict] of Object.entries({ sw, fr, ar, pt, es, de, zh })) {
      expect(Object.keys(dict).sort(), code).toEqual(Object.keys(en).sort());
      for (const key of Object.keys(en)) expect(marks(dict[key] ?? ""), `${code} ${key}`).toBe(marks(en[key] ?? ""));
    }
  });
});
