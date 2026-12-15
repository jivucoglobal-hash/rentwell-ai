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
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.

<!-- LOVABLE:END -->

## Rentwell AI project rules

- Isolation: this hackathon edition never connects to, imports from or copies the original Rentwell app. Why: owner's non-negotiable rule.
- Money is computed only in `src/lib/costs.ts`; AI never produces or alters amounts. Why: totals must be exact and testable.
- Ranking is the rule-based `src/lib/matching.ts`; AI only reads the request into a fixed form and writes a summary that must pass `isGrounded`. Why: AI must not invent listings, prices or amenities.
- Every AI call lives in `src/lib/search.server.ts`, receives the renter's text only as delimited data, and has a rule-based fallback (`src/lib/parse-request.ts`). Why: prompt-injection safety and working search when AI is down.
- AI requests are counted by the `consume_ai_request` database function (daily, global and per-minute burst); limits, AI time limits and the reuse period live in `app_settings` and are read through `src/lib/ai-guard.server.ts`. Why: owner-adjustable limits enforced on the server.
- The AI limit key is the hashed network address, never a cookie. Why: a cookie can be dropped or raced to get a fresh allowance.
- Every AI call goes through `collectText` with a time limit and is cancelled on timeout. Why: a slow AI service must never keep a renter waiting.
- AI answers are shared in `ai_search_cache` under a fingerprint; bump `ANSWER_VERSION` in `ai-guard.server.ts` whenever the AI instructions change. Why: answers read under old instructions must not be reused.
- A request for a place or feature the records cannot hold is flagged (`outsideKnownAreas`, `unrecordedFeature`) and scored as unmet; never map it to something similar. Why: no listing may appear to meet a requirement it does not.
- `ai_usage`, `ai_burst`, `ai_search_cache`, `app_settings` and `saved_properties` have no public access; only server code with the admin client touches them, scoped to the caller's httpOnly visitor cookie. Why: no accounts in the demo.
- Homes are saved only through the `save_property` database function, which caps saves per visitor cookie and per hashed network address. Why: a cookie-only cap is reset by dropping the cookie.
- All listings, images and neighbourhood profiles are fictional and labelled as demonstration content in the UI; unknown neighbourhood facts show "Information not yet verified". Why: owner's honesty rules.
- Business rules are tested in `src/test/rentwell-rules.test.ts`; the server search path (limits, fallback, grounding) in `src/test/search-server.test.ts` with the AI gateway mocked. Why: no test may spend real AI requests.
- `isGrounded` rejects listing codes, naira amounts, amenity labels and area names absent from the facts given to the AI; new fact types shown to renters must be added to it. Why: explanations must never state what the records do not.
- AI answers are cached per tab in `src/lib/search-cache.ts` (AI mode only). Why: reloads must not spend AI requests, and basic-mode answers must retry the AI.
- Routes read page-address values only through `textParams` in `src/lib/search-params.ts`, never a text-only schema. Why: the router turns `?q=12345` into a number, and a text-only schema showed an error page.
- Every route sets `staticData.sitemap`; the public address is `BASE_URL` in `src/routes/sitemap[.]xml.ts` (also in `public/robots.txt` and README). Why: one place to change if the address is renamed.
- `src/components/ui` holds only components that are imported; add a shadcn component and its package when first used. Why: unused template code was removed for code-quality review.
- Repository documents (README, ARCHITECTURE, SPRINT_CONTRIBUTIONS, AI_DISCLOSURE, SECURITY, TEST_REPORT, CHANGELOG, DEMO_GUIDE) record only verified facts with real timestamps; update TEST_REPORT and CHANGELOG with each change. Why: competition rules and the owner forbid invented results or history.
