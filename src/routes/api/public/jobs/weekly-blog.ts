import { createFileRoute } from "@tanstack/react-router";
import { authenticateCronRequest } from "@/integrations/supabase/cron-auth";

// Weekly scheduled job: researches this week's headlines and publishes one Swahili article by Mr. Kileleni.
export const Route = createFileRoute("/api/public/jobs/weekly-blog")({
  server: { handlers: { POST: async ({ request }) => {
    const authFailure = await authenticateCronRequest(request);
    if (authFailure) return authFailure;
    const { writeWeeklyPost } = await import("@/lib/blog-writer.server");
    try { return Response.json({ success: true, ...(await writeWeeklyPost()) }); }
    catch (e) { console.error("weekly blog failed", e); return Response.json({ success: false }, { status: 500 }); }
  } } },
});
