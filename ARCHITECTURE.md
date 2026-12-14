# Architecture

Rentwell AI — Hackathon Edition. This document describes the system as implemented on 14 December 2026.

## Overview

```mermaid
flowchart TD
  U[Renter's browser] -->|describes need| P[Pages<br/>home, search, listings, calculator,<br/>risk check, neighbourhoods, compare, saved]
  P -->|server functions<br/>cross-site request protection| S[Server]
  S --> L{Usage limit<br/>consume_ai_request}
  L -->|allowed| A1[AI reads the request<br/>into a fixed form]
  L -->|limit reached| R[Rule-based reader<br/>basic search mode]
  A1 -->|AI fails or answer unreadable| R
  A1 --> M[Rule-based matching and ranking]
  R --> M
  D[(Public demo tables<br/>properties, neighbourhoods)] --> M
  M --> C[Cost arithmetic]
  M --> F[Fraud Shield rules]
  M --> A2[AI writes a short explanation<br/>from the calculated results only]
  A2 --> G{Grounding check}
  G -->|passes| P
  G -->|fails: explanation dropped| P
  S --> V[(Server-only tables<br/>ai_usage, app_settings, saved_properties)]
```

## Request flow for a search

1. The browser sends the renter's text (3–600 characters, validated on the server) to the `searchHomes` server function.
2. The server calls the database function `consume_ai_request`. It counts the request against a per-network daily allowance and a global daily limit inside one locked transaction, and answers `ok`, `visitor_limit` or `platform_limit`.
3. If allowed, the AI model fills in a fixed form (budget, areas, home types, amenities, near university, transport, language). The renter's text is wrapped in a `<renter_request>` block and the instructions tell the model to treat it as data. Every field is a fixed choice or a number.
4. If the limit is reached, the AI fails or its answer cannot be read, `parse-request.ts` reads the request with keyword rules and the page shows "Basic search mode".
5. `matching.ts` scores every available listing from the database. Listings with risk flags are never recommended; they appear in a separate "not recommended" block.
6. `costs.ts` adds rent, agency fee, legal fee, caution deposit and other charges.
7. The AI is asked for a 2–4 sentence explanation. It receives only the calculated results, never the renter's text. `isGrounded` drops the explanation if it mentions a listing code, naira amount, amenity or area that is not in those results.
8. The browser keeps an AI answer for 30 minutes per tab, so reloading a results page does not spend another AI request.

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
| `src/lib/search.server.ts`                     | The only file that calls AI. Limits, fallback and grounding check.                                  |
| `src/lib/search-cache.ts`                      | Browser cache of AI answers for the current tab.                                                    |
| `src/lib/properties.server.ts`                 | Read-only access to public demo tables.                                                             |
| `src/lib/saved.server.ts`, `visitor.server.ts` | Saved homes and the anonymous visitor cookie.                                                       |
| `src/lib/properties.functions.ts`              | Server function declarations with input validation.                                                 |
| `src/test/`                                    | Automated tests.                                                                                    |
| `drizzle/migrations/`                          | Database setup: tables, access rules, the limit function and the fictional records.                 |

## Database

| Table              | Public access | Purpose                                 |
| ------------------ | ------------- | --------------------------------------- |
| `properties`       | Read only     | 26 fictional listings                   |
| `neighbourhoods`   | Read only     | 6 demonstration area profiles           |
| `app_settings`     | None          | Adjustable limits                       |
| `ai_usage`         | None          | Daily AI request counts per network key |
| `saved_properties` | None          | Saved homes per anonymous visitor       |

Row-level security is on for every table. The three private tables have no public rule and no public grant, so only server code can reach them. Indexes exist on listing area, on home type with rent, and on saved homes by listing.

## Scoring rule

Budget 40, home type 25, area 15, near the university 15, transport 10, each amenity 5. The score is the share of points for the requirements the renter stated. A rent up to 15% over budget earns 15 of the 40 budget points. Ties are ordered by lowest total move-in cost.

## Technology

TanStack Start (React 19, TypeScript, server-side rendering), Tailwind CSS v4, TanStack Query, Lovable Cloud (PostgreSQL), Lovable AI Gateway (`openai/gpt-6.1-sol`), Vitest, Playwright for browser checks.

## Scalability: what is demonstrated and what is not

Demonstrated on 14 December 2026: single-user journeys, and 20 simultaneous searches from one browser, which completed in 13 seconds with the global AI limit holding exactly (see TEST_REPORT.md). Nothing larger has been measured.

Known limits of the current design:

- Every search reads all listings and ranks them in memory. This suits hundreds of listings. Beyond a few thousand, filtering must move into the database, and one read returns at most 1,000 rows.
- Listing pages are not paginated.
- The limit function takes a short lock per AI request, which serialises that step.
- There is no server-side cache; browsers cache listings for five minutes.
- Monitoring is server error logs only.

## Technical debt

- No end-to-end browser tests in the repository; browser checks are run by hand and recorded in TEST_REPORT.md.
- AI calls have no time limit, by decision: a cancelled call is still charged.
- The seed value for the per-network allowance in the setup file is 20; the live setting is 100 (changed in `app_settings`).
