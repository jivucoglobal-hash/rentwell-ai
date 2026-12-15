# Changelog

Times are West Africa Time.

## 15 December 2026, 18:42 — final checks

- No code changed. 44 of 44 tests passed; deep security scan of `12eaaa6` returned no critical finding and five warnings, recorded with their assessment in SECURITY.md; published site re-tested at the new address (TEST_REPORT.md).

## 15 December 2026, 18:32 — address renamed

### Changed

- At the owner's request the published address was renamed from `pixel-perfect-replay-51758.lovable.app` to <https://rentwell-ai.lovable.app>. The README, `robots.txt` and the sitemap now use the new address. Earlier entries keep the address that was true when they were written.

## 15 December 2026, 18:22 — publication

### Added

- Published at <https://pixel-perfect-replay-51758.lovable.app> with the owner's written authorization of 18:09.
- `/sitemap.xml` listing the five public pages (home, browse, affordability, neighbourhoods, risk check); search results, saved homes, comparison and individual fictional listings are left out. `robots.txt` points to it.

## 15 December 2026, 18:10–18:20 — hand-typed page addresses

### Fixed

- A hand-typed address holding only a number, such as `/search?q=12345`, `/properties?max=150000` or `/compare?codes=123`, showed an error page. The router reads such a value as a number, and the pages accepted text only. Address values are now read through `src/lib/search-params.ts`: numbers and true/false are read as the text that was typed, and anything else (a list, an object, an empty value) counts as not given, so the page shows its normal empty state. Found in the audit of 15 December.

- When the database refuses a request (for example saving a listing code that does not exist), visitors now get a short plain message; the database's own wording goes to the server log only. Previously it was passed on and could name internal tables and rules (deep security scan of 15 December, 18:17, warning level). Applied to saved homes and to the listing and neighbourhood readers.

### Added

- 3 automated tests for hand-typed addresses (44 in total).
- The limits of the network-based saved-homes cap are written down in SECURITY.md and the README.

## 15 December 2026, 18:02–18:06 — saved-homes cap

### Changed

- Saving a home now goes through one locked database step (`save_property`) that enforces 50 homes per browser and 500 per network. Previously the cap was counted per cookie only, so clearing the cookie gave a fresh allowance (reported by the deep security scan of 15 December, warning level). Both caps can be adjusted in `app_settings` (`saved_limit_per_visitor`, `saved_limit_per_network`).

## 14 December 2026, 18:31–18:45 — final optimization round

### Added

- Time limits on AI calls (10 seconds to read a request, 8 seconds to explain), adjustable in `app_settings`. On a timeout the call is cancelled and basic search takes over with a clear notice.
- Burst protection: 30 AI requests per network per minute, adjustable.
- Shared store of AI answers: an identical request within 30 minutes is answered without a new AI call.
- A place outside the demonstration areas or a feature the records do not hold now counts as an unmet requirement instead of being ignored.
- "Slower than usual" note after 6 seconds of waiting; the results page gives up after 30 seconds and offers "Try again".
- 10 automated tests: slow answer, read timeout, explanation timeout, burst limit, answer reuse (3), unknown place, unknown feature, basic-mode place check.

### Changed

- AI limits are keyed by network address only. Previously an unknown address fell back to a cookie, which simultaneous first visits could bypass (found in testing).
- Search reads only available listings from the database.
- The AI is told how everyday words map to amenities ("water for the compound" is borehole water).
- Warning and danger text colours darkened to meet contrast rules; the demonstration banner and the browse page count are now proper page landmarks and headings.

## 14 December 2026, evening — hardening and documentation

### Added

- Explanation check now also rejects amenities and areas that are not in the records.
- Results-page reloads reuse the earlier AI answer for 30 minutes instead of spending another request.
- 17 automated tests for the server search path, including a simulated AI outage and both limits.
- ARCHITECTURE, SPRINT_CONTRIBUTIONS, AI_DISCLOSURE, SECURITY, TEST_REPORT, CHANGELOG, DEMO_GUIDE and `.env.example`.

### Changed

- Per-network AI allowance raised from 20 to 100 a day (global limit unchanged at 500).
- `ws` updated to 8.23.2 to clear a package advisory.
- Code formatted; generated files excluded from the formatting check.
- Event name corrected to Calabar Build Hackathon 2026.

### Removed

- 42 unused interface template files and 34 unused packages.

## 14 December 2026, 16:40–16:45 — first working version

- Conversational search in English and Pidgin with basic-mode fallback.
- Rule-based matching with reasons, unmet requirements and limitations.
- Grounded AI explanation.
- Move-in cost breakdown and rent calculator.
- Fraud Shield warnings and risk check.
- Neighbourhoods, comparison, saved homes.
- Dedicated backend with 26 fictional listings, 6 area profiles and 8 AI-generated photos.
- 14 rule tests.

## 10 December 2026

- Empty starter template.
