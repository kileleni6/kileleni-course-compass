import { describe, expect, it } from "vitest";
import { translatedHead } from "@/lib/page-meta";
import { pageHead } from "@/lib/catalog";
import { translate } from "@/lib/i18n";

describe("public search metadata", () => {
  it("provides a self-referencing canonical and both SEO languages", () => {
    const head = translatedHead("meta.blog.t", "meta.blog.d");
    expect(head.links).toEqual([{ rel: "canonical", href: "https://kileleni.net/blog" }]);
    expect(head.meta).toContainEqual({ name: "description", content: `${translate("sw", "meta.blog.d")} ${translate("en", "meta.blog.d")}` });
  });
  it("keeps private screens out of search", () => {
    expect(translatedHead("meta.auth.t", "meta.auth.d", true).meta).toContainEqual({ name: "robots", content: "noindex, nofollow" });
  });
  it("gives each article its own URL and article type", () => {
    const head = pageHead("Title", "Description", false, "/blog/test", "article");
    expect(head.meta).toContainEqual({ property: "og:url", content: "https://kileleni.net/blog/test" });
    expect(head.meta).toContainEqual({ property: "og:type", content: "article" });
  });
});
