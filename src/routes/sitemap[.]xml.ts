import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/sitemap.xml")({
  server: { handlers: { GET: async () => {
    try {
      const { buildSitemap } = await import("@/lib/sitemap.server");
      return new Response(await buildSitemap(), { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=300" } });
    } catch (error) {
      console.error("Sitemap unavailable", error);
      return new Response("Sitemap temporarily unavailable", { status: 503 });
    }
  } } },
});
