<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Application rules
- Use TanStack leaf routes for public pages and the client-only `_authenticated` layout for private learning views, because browser sessions are unavailable during SSR.
- Read public course data through server functions and Query loaders; use authenticated server functions and database RLS for all private writes, because UI gates alone do not secure data.
- Keep course access in unique enrollment rows; free enrollment must validate the published zero-price course in the database, and paid enrollment must wait for a verified provider webhook.
- Store administrator roles separately from editable profiles and validate them in every management operation, because students must not be able to escalate their privileges.
- Keep colors, fonts, and shared visual styling in the global design system and media in asset pointers, so all public and private screens share a consistent theme.
- Quiz answers live only in quiz_questions (admin-only RLS); students get questions and grading through security-definer functions, so correct answers never reach the browser before submission.
- Certificates are issued only by the claim_certificate database function, which checks all lessons and quizzes, so completion can't be faked from the client.
- Product download links live in admin-only product_files and are released only by get_product_download to owners, so the store never exposes files to non-buyers.
- Points and badges are computed from progress, passed quizzes and certificates in src/lib/growth.ts, not stored, so they can't drift or be faked.

- Paid course access comes only from syncSnippePayment (src/lib/snippe.server.ts), which re-reads the status from Snippe's API, because webhook bodies are unsigned hints.
- UI phrases go through src/lib/i18n.tsx (Swahili default, English fallback), so new strings stay translatable.
- Lesson videos are YouTube/Vimeo links embedded via src/lib/video.ts, so hosting carries no video files.
- The weekly blog is written by src/lib/blog-writer.server.ts from Google News headlines and called only by the managed cron route /api/public/jobs/weekly-blog, so no public caller can spend AI usage.
- Cookie consent goes only through src/lib/consent.ts (Consent Mode); the defaults script in __root head must stay the first script.
- The sitemap reads published content with unique-slug pagination and a bounded URL count, because API response caps must not hide public pages from crawlers.
