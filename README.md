# Rentwell AI — Hackathon Edition

**Find the right home, intelligently.**

Rentwell AI is an intelligent housing discovery and decision-making assistant. A renter describes the home they need in plain English or Nigerian Pidgin; Rentwell AI reads the request, matches it against property records, explains every recommendation, warns about risky listings and shows the full cost to move in.

This repository is the dedicated edition built for **Calabar Build Hackathon 2026** (Tech Conference Calabar). The demonstration focuses on Calabar, Cross River State, Nigeria.

**Live demonstration:** <https://pixel-perfect-replay-51758.lovable.app> (no account needed)

> **Demonstration data only.** Every listing, price, photo and neighbourhood profile in this app is fictional. No property shown is available to rent and none has been physically verified. Photos are AI-generated.

## Team

**JIVU & CO** — Jeremiah John Ivu, Solo Founder, Product Architect, AI-Assisted Developer and Project Lead.

AI tools used: Lovable and ChatGPT. See [AI_DISCLOSURE.md](AI_DISCLOSURE.md).

## Documents

| Document                                           | Contents                                                                   |
| -------------------------------------------------- | -------------------------------------------------------------------------- |
| [ARCHITECTURE.md](ARCHITECTURE.md)                 | System diagram, request flow, code layout, database, scalability limits    |
| [SPRINT_CONTRIBUTIONS.md](SPRINT_CONTRIBUTIONS.md) | What existed before the sprint and what was built during it, with evidence |
| [AI_DISCLOSURE.md](AI_DISCLOSURE.md)               | AI tools used to build the project and AI inside the product               |
| [SECURITY.md](SECURITY.md)                         | Security review results and open items                                     |
| [TEST_REPORT.md](TEST_REPORT.md)                   | Every test run, with results                                               |
| [DEMO_GUIDE.md](DEMO_GUIDE.md)                     | Step-by-step demonstration                                                 |
| [CHANGELOG.md](CHANGELOG.md)                       | Dated list of changes                                                      |

## The problem

Renters in Calabar typically search through agents and word of mouth. Three things go wrong repeatedly:

1. **Hidden costs.** The advertised rent leaves out agency fees, legal fees, caution deposits and service charges, so people commit to homes they cannot actually afford.
2. **Poor fit.** Listings are hard to compare against personal needs such as budget, distance to campus or transport.
3. **Rental scams.** Renters are pressured to pay before viewing, or to pay "inspection fees", with no way to judge the warning signs.

## The solution

| Feature                 | What it does                                                                                                                                                                     |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Conversational search   | Describe your need in English or Pidgin. AI converts it into a fixed set of requirements (budget, area, home type, amenities, transport, nearness to the University of Calabar). |
| Explainable matching    | A transparent rule-based score ranks listings and shows, for each one, requirements met, requirements not met, whether it is within budget and things to know.                   |
| Grounded AI explanation | A short AI-written summary of the ranking. It is discarded automatically if it mentions any listing code or naira amount that is not in the database records it was given.       |
| Rental affordability    | Annual rent + agency fee + legal fee + caution deposit + other charges, compared with the renter's budget. Plain arithmetic, never AI.                                           |
| Rentwell Fraud Shield   | Listings with warning signs are never recommended, and a rule-based risk check lets renters assess any offer. Advisory only; it assesses offers, not people.                     |
| Neighbourhoods          | Demonstration area profiles with rent ranges calculated from the listings. Anything not independently confirmed shows "Information not yet verified".                            |
| Compare and save        | Side-by-side comparison of up to three homes, and a saved list that needs no account.                                                                                            |
| Basic search mode       | If AI is unavailable, too slow or a limit is reached, a keyword-based reader takes over and the page says so clearly, with the reason.                                           |

## How AI is used safely

- AI keys stay on the server; the browser never sees them.
- The renter's text is passed to the AI only as delimited data, and the AI can only fill in a fixed form with fixed choices.
- The AI that writes the explanation never sees the renter's raw text, only the calculated results.
- AI never calculates money and cannot add listings: only database records can be shown.
- The explanation is discarded if it mentions a listing code, naira amount, amenity or area that is not in the records.
- A place outside the six demonstration areas, or a feature the records do not hold, is shown as an unmet requirement on every listing. It is never silently dropped or swapped for something similar.
- Limits: 100 AI requests per network per day, 30 per network per minute and 500 across the app per day, enforced on the server and adjustable in the database. Calculators are unlimited.
- AI calls are cancelled after 10 seconds (reading) or 8 seconds (explanation); basic search then takes over.
- An identical request within 30 minutes reuses the stored answer, and reloading a results page makes no new request.

## Technology

- TanStack Start (React 19, TypeScript, server-side rendering), Tailwind CSS v4
- Lovable Cloud (PostgreSQL with row-level security) — a backend created for this edition only
- Lovable AI Gateway (`openai/gpt-6.1-sol`) through server functions
- Vitest for rule tests; Playwright for browser checks

## Running it locally

Requires [Bun](https://bun.sh) 1.2 or later.

```sh
git clone <this-repository-url>
cd <repository-name>
bun install
bun run dev      # http://localhost:8080
bun run test     # 44 automated tests
bun run lint     # formatting and code rules
bun run build    # production build
```

**Environment.** The committed `.env` holds only public identifiers for the dedicated demonstration backend, so no setup is needed to read listings. See [.env.example](.env.example).

**What works on a fresh copy without private keys** (tested 14 December 2026): browsing and filtering listings, listing pages and cost tables, the rent calculator, the risk check, neighbourhoods, comparison, and search in basic mode.

**What needs the server keys**, which are managed by Lovable and cannot be shared: AI search and saved homes. To see those, use the live demonstration at <https://pixel-perfect-replay-51758.lovable.app>.

**Using your own backend.** A judge who wants AI search and saved homes on a local copy needs a Lovable project of their own: import the repository into Lovable, enable Lovable Cloud, and apply the files in `drizzle/migrations/` in order. That creates the tables, access rules, limits and all fictional records, and Lovable supplies the two server keys. Without Lovable, a PostgreSQL-compatible Supabase project and an AI key would need small code changes that are not provided here.

## Three-minute demonstration

1. **Find a home within budget.** On the home page choose the first example ("I am a student at the University of Calabar…"). Show "What we understood", the AI explanation, and the first match: 100% of requirements, with a note that fees push the total to ₦380,000.
2. **Spot scam indicators.** On the same results page scroll to "Fits on paper, but not recommended": a ₦150,000 listing excluded by Fraud Shield with its warning signs. Then open **Risk check** and tick "I am asked to pay before seeing the property".
3. **Calculate the real cost.** Open **Rent calculator**: ₦350,000 rent becomes ₦470,000 to move in, a ₦20,000 shortfall on a ₦450,000 budget.
4. Optional: try the Pidgin example, then compare two homes.

## Sprint contributions

Official sprint start: 14 December 2026, 16:00 WAT. The full record with commit evidence is in [SPRINT_CONTRIBUTIONS.md](SPRINT_CONTRIBUTIONS.md).

**Pre-existing Rentwell concepts (ideas only, no code reused):** digital property discovery, verified listings, landlord and tenant connections, AI-powered matching, neighbourhood insights, inspection coordination, rental payment and verification, administration and field-officer management, search and filtering.

**Before the sprint:** an empty starter project (10 December) and planning documents. No product code.

**Built during the sprint (14 December 2026, from 16:40 WAT):**

- Conversational search in English and Pidgin with basic-mode fallback
- Explainable rule-based matching and grounded AI explanation
- Move-in cost breakdown and rent calculator
- Fraud Shield: risk warnings on listings and a rule-based risk check
- Neighbourhoods, comparison, saved homes
- Dedicated backend with 26 fictional listings, 6 area profiles and 8 AI-generated photos
- Server-enforced AI limits and burst protection, tested under simultaneous requests
- AI time limits, shared reuse of AI answers, honest handling of unknown places and features
- 44 automated tests

## Test results (14 and 15 December 2026)

Full details in [TEST_REPORT.md](TEST_REPORT.md).

| Check                                                                                                         | Result                                                                                 |
| ------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Automated tests (costs, request reading, matching, risk, server search path)                                  | 44 of 44 passed                                                                        |
| Type check and code rules                                                                                     | Passed                                                                                 |
| English, two Pidgin, ambiguous, impossible-budget and no-match requests                                       | Passed in a browser with the live AI; no invented listing in any answer                |
| Unknown feature (swimming pool, gym) and unknown place (Lekki)                                                | Passed: shown as unmet on every listing; "no listing meets every requirement"          |
| Off-topic text                                                                                                | Passed: declined as not a housing request                                              |
| Manipulation attempt                                                                                          | Passed: the AI refused, basic search took over, only real demonstration listings shown |
| Real AI timeout (time limit lowered to 1 second)                                                              | Passed: basic search answered in 2 to 6 seconds with the "took too long" notice        |
| Burst limit (lowered to 3) with 10 simultaneous searches                                                      | Passed: 3 reached the AI, 7 used basic search with the burst notice                    |
| Global AI limit with 20 simultaneous searches (17:43, not repeated)                                           | Passed: exactly 5 of 5 remaining requests used AI; 15 used basic mode                  |
| Identical request from a fresh browser with the allowance at 0                                                | Passed: served from the stored AI answer                                               |
| 20, 50 and 100 simultaneous basic searches (development preview)                                              | No errors; median 0.73 s, 0.68 s, 0.98 s                                               |
| Full visitor journey, calculator, risk check, compare, saved homes                                            | Passed                                                                                 |
| Hand-typed and malformed page addresses (15 December)                                                         | Passed: normal page every time, no error page                                          |
| Saved-homes cap: fresh browser on the same network at the cap (15 December)                                   | Passed: refused; works again when the cap is restored                                  |
| Published site: AI search in English and Pidgin, compare, save, calculator, risk check, sitemap (15 December) | Passed in one run without an account                                                   |
| Accessibility rules on 10 pages at desktop and phone width (axe-core)                                         | 0 violations after fixes                                                               |
| Keyboard-only search                                                                                          | Passed                                                                                 |
| Internal links                                                                                                | 41 checked, none broken                                                                |
| Fresh-copy installation                                                                                       | Passed for install, tests and build                                                    |
| Security scan (basic) and package scan                                                                        | No findings                                                                            |

## Known limitations

- All data is fictional; there are no real landlords, bookings or payments.
- No sign-in. Saved homes are tied to a browser cookie and are lost if cookies are cleared.
- Saving is capped at 50 homes per browser and 500 per network. People on one network share the 500, and someone who changes network and clears cookies gets a fresh allowance. Details in [SECURITY.md](SECURITY.md).
- AI limits are counted per network, so people on one network share an allowance. They are simple controls suitable for a demonstration, not hardened against determined abuse.
- Load was measured only on the development preview, up to 100 simultaneous requests. Search ranks all available listings in memory, and the browse page is not paginated.
- A timed-out AI call may still be charged by the AI service.
- Neighbourhood facts such as electricity, flood risk, safety and fares are not yet verified and are shown as such.
- Basic search mode understands common keywords only.
- Tested in Chromium only; Safari, Firefox, real phones and screen readers are untested. The published site was tested once (15 December); load and limit tests were run on the development preview only.

## Future roadmap

- Verified listings and inspection records from real field officers
- Verified neighbourhood information with sources
- Accounts for renters and landlords; AI landlord listing assistant
- More languages (Efik, Ibibio)
- Voice input

## Ownership

Copyright © 2026 JIVU & CO. All rights reserved. This dedicated hackathon edition is publicly accessible for competition evaluation. No commercial use, redistribution or modification rights are granted except through express written permission or applicable law.
