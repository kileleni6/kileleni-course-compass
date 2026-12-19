import { publicDb } from "./public-db.server";

const origin = "https://kileleni.net";
export const publicPaths = ["/", "/courses", "/paths", "/store", "/blog", "/about", "/portfolio", "/contact", "/privacy", "/terms", "/refund", "/verify"];
export function sitemapXml(paths: string[]) {
  const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map(path => `<url><loc>${escape(origin + path)}</loc></url>`).join("")}</urlset>`;
}
/** Read only published public content, without a cross-request in-memory cache. */
export async function buildSitemap() {
  const db = publicDb();
  const paths = [...publicPaths];
  for (const table of ["courses", "blog_posts"] as const) {
    let last = "";
    let count = 0;
    // Sitemap protocol permits at most 50,000 URLs. Database pagination uses
    // the unique slug rather than assuming the API always returns 1000 rows.
    while (paths.length < 50000) {
      let query = db.from(table).select("slug").eq("status", "published").order("slug").limit(Math.min(500, 50000 - paths.length));
      if (last) query = query.gt("slug", last);
      if (table === "blog_posts") query = query.lte("published_at", new Date().toISOString());
      const { data, error } = await query;
      if (error) throw new Error("Sitemap content unavailable.");
      if (!data?.length) break;
      for (const row of data) paths.push(`/${table === "courses" ? "courses" : "blog"}/${encodeURIComponent(row.slug)}`);
      last = data[data.length - 1]?.slug ?? last;
      count += data.length;
      if (count >= 50000) break;
    }
  }
  return sitemapXml(paths);
}
