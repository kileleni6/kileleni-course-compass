import { describe, expect, it } from "vitest";
import { languages, translate } from "@/lib/i18n";
describe("languages", () => {
  it("offers 8 languages, Swahili first and English second", () => { expect(languages).toHaveLength(8); expect(languages[0]?.code).toBe("sw"); expect(languages[1]?.code).toBe("en"); });
  it("falls back to English for missing phrases", () => { expect(translate("fr", "pay.button")).toBe("Pay with mobile money"); expect(translate("sw", "nav.login")).toBe("Ingia"); });
});
