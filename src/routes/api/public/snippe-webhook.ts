import { createFileRoute } from "@tanstack/react-router";
import { syncSnippePayment } from "@/lib/snippe.server";

// Snippe calls this when a payment changes. The body is only a hint: the status is re-read from Snippe with our API key.
export const Route = createFileRoute("/api/public/snippe-webhook")({
  server: { handlers: { POST: async ({ request }) => {
    const body = (await request.json().catch(() => null)) as { data?: { reference?: string } } | null;
    const reference = body?.data?.reference;
    if (typeof reference !== "string" || reference.length > 100) return new Response("ignored", { status: 200 });
    await syncSnippePayment(reference);
    return new Response("ok", { status: 200 });
  } } },
});
