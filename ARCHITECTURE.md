# Architecture

Rentwell AI — Hackathon Edition. This document describes the system as implemented on 14 December 2026.

## Overview

```mermaid
flowchart TD
  U[Renter's browser] -->|describes need| P[Pages<br/>home, search, listings, calculator,<br/>risk check, neighbourhoods, compare, saved]
  P -->|server functions<br/>cross-site request protection| S[Server]
  S --> K{Stored answer for<br/>an identical request?}
  K -->|yes: no AI call| M
  K -->|no| L{Daily and burst limits<br/>consume_ai_request}
  L -->|allowed| A1[AI reads the request<br/>into a fixed form<br/>10 s time limit]
  L -->|limit reached| R[Rule-based reader<br/>basic search mode]
  A1 -->|AI fails, times out<br/>or answer unreadable| R
  A1 --> M[Rule-based matching and ranking]
  R --> M
  D[(Public demo tables<br/>properties, neighbourhoods)] --> M
  M --> C[Cost arithmetic]
  M --> F[Fraud Shield rules]
  M --> A2[AI writes a short explanation<br/>from the calculated results only]
  A2 --> G{Grounding check}
  G -->|passes| P
  G -->|fails: explanation dropped| P
  S --> V[(Server-only tables<br/>ai_usage, ai_burst, ai_search_cache,<br/>app_settings, saved_properties)]
```

## Request flow for a search

1. The browser sends the renter's text (3–600 characters, validated on the server) to the `searchHomes` server function.
2. The server reads the available listings and the adjustable settings at the same time, then looks for a stored AI answer for an identical request (same text ignoring capitals and spacing, stored under a one-way fingerprint, reused for 30 minutes). A stored answer is served without calling the AI or spending allowance. Its explanation is reused only if the listings it was written from are unchanged.
3. Otherwise the server calls the database function `consume_ai_request`. Inside one locked transaction it checks the global daily limit, the per-network daily allowance and the per-network per-minute burst limit, and answers `ok`, `platform_limit`, `visitor_limit` or `burst_limit`.
4. If allowed, the AI model fills in a fixed form (budget, areas, home types, amenities, near university, transport, language, and two yes/no flags: "names a place outside the list" and "asks for a feature the records do not hold"). The renter's text is wrapped in a `<renter_request>` block and the instructions tell the model to treat it as data. Every field is a fixed choice, a number or yes/no.
5. The AI call has a time limit (10 seconds, adjustable). When it passes, the call is cancelled. If a limit is reached, the AI fails, times out or its answer cannot be read, `parse-request.ts` reads the request with keyword rules and the page shows "Basic search mode" with the reason.
6. `matching.ts` scores every available listing. Listings with risk flags are never recommended; they appear in a separate "not recommended" block. A place or feature the records cannot hold is counted as an unmet requirement on every listing, so nothing is shown as a full match.
7. `costs.ts` adds rent, agency fee, legal fee, caution deposit and other charges.
8. The AI is asked for a 2–4 sentence explanation, with its own time limit (8 seconds, adjustable). It receives only the calculated results, never the renter's text. `isGrounded` drops the explanation if it mentions a listing code, naira amount, amenity or area that is not in those results. If this step fails or times out, the matches are shown without it.
9. The browser also keeps an AI answer for 30 minutes per tab, so reloading a results page makes no server call at all. It gives up and offers "Try again" if the server has not answered in 30 seconds.

## Code layout

| Path                                           | Responsibility                                                                                      |
| ---------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `src/routes/`                                  | One file per page. Loaders read data through server functions.                                      |
| `src/components/`                              | Shared interface parts (site header and footer, search box, listing card, calculator, save button). |
| `src/lib/domain.ts`                            | Shared types, labels and the list of areas, home types and amenities.                               |
| `src/lib/costs.ts`                             | The only place money is calculated. Plain arithmetic.                                               |
| `src/lib/matching.ts`                          | Rule-based scoring and ranking.                                                                     |
| `src/lib/parse-request.ts`                     | Keyword reader used in basic search mode.                                                           |
| `src/lib/risk.ts`                              | Fraud Shield rules for the risk check.                                                              |
| `src/lib/search.server.ts`                     | The only file that calls AI. Time limits, fallback and grounding check.                             |
| `src/lib/ai-guard.server.ts`                   | Adjustable settings, usage limits and the shared store of AI answers.                               |
| `src/lib/search-cache.ts`                      | Browser cache of AI answers for the current tab.                                                    |
| `src/lib/properties.server.ts`                 | Read-only access to public demo tables.                                                             |
| `src/lib/saved.server.ts`, `visitor.server.ts` | Saved homes and the anonymous visitor cookie.                                                       |
| `src/lib/properties.functions.ts`              | Server function declarations with input validation.                                                 |
| `src/test/`                                    | Automated tests.                                                                                    |
| `drizzle/migrations/`                          | Database setup: tables, access rules, the limit function and the fictional records.                 |

## Database

| Table              | Public access | Purpose                                                         |
| ------------------ | ------------- | --------------------------------------------------------------- |
| `properties`       | Read only     | 26 fictional listings                                           |
| `neighbourhoods`   | Read only     | 6 demonstration area profiles                                   |
| `app_settings`     | None          | Adjustable limits                                               |
| `ai_usage`         | None          | Daily AI request counts per network key                         |
| `ai_burst`         | None          | AI request counts per network per minute                        |
| `ai_search_cache`  | None          | AI answers stored under a fingerprint of the request, for reuse |
| `saved_properties` | None          | Saved homes per anonymous visitor                               |

Adjustable settings in `app_settings`: `ai_daily_limit_per_visitor` (100), `ai_daily_limit_platform` (500), `ai_burst_limit_per_minute` (30), `ai_read_timeout_ms` (10000), `ai_explain_timeout_ms` (8000), `ai_cache_minutes` (30).

Row-level security is on for every table. The five private tables have no public rule and no public grant, so only server code can reach them. Indexes exist on listing area, on home type with rent, and on saved homes by listing.

## Scoring rule

Budget 40, home type 25, area 15, near the university 15, transport 10, each amenity 5. The score is the share of points for the requirements the renter stated. A rent up to 15% over budget earns 15 of the 40 budget points. Ties are ordered by lowest total move-in cost.

## Technology

TanStack Start (React 19, TypeScript, server-side rendering), Tailwind CSS v4, TanStack Query, Lovable Cloud (PostgreSQL), Lovable AI Gateway (`openai/gpt-6.1-sol`), Vitest, Playwright for browser checks.

## Scalability: what is demonstrated and what is not

Measured on 14 December 2026 against the development preview, not a production deployment (details in TEST_REPORT.md):

- 20, 50 and 100 simultaneous basic-mode searches: no errors; median 0.73 s, 0.68 s and 0.98 s.
- 20, 50 and 100 simultaneous listing-page loads: no errors; median 0.85 s, 1.23 s and 2.13 s.
- AI searches in normal use took 3 to 9 seconds end to end; a repeated request served from the answer store took 0.6 seconds.
- Limits held under simultaneous requests: the global limit with 20 at once, the burst limit with 10 at once.

Nothing larger has been measured, and no capacity beyond these figures is claimed.

Known limits of the current design:

- Search reads all available listings (filtered in the database) and ranks them in memory. This suits hundreds of listings. Beyond a few thousand, more filtering must move into the database, and one read returns at most 1,000 rows.
- The browse page loads all listings once and filters in the browser; it is not paginated. With 26 records this is one small request; it must be paginated before the data grows.
- The limit function takes a short lock per AI request, which serialises that step.
- Two identical requests arriving at the same moment are both sent to the AI; reuse starts once the first answer is stored.
- Monitoring is server error logs only.

## Technical debt

- No end-to-end browser tests in the repository; browser checks are run by hand and recorded in TEST_REPORT.md.
- A cancelled (timed-out) AI call may still be charged by the AI service.
- The burst limit uses fixed one-minute windows, so up to twice the limit can pass across a window boundary.
- The seed value for the per-network allowance in the first setup file is 20; the live setting is 100 (changed in `app_settings`).
