# Sprint contributions

Calabar Build Hackathon 2026. Official sprint start: Monday 14 December 2026, 16:00 WAT (15:00 UTC).

Times below are West Africa Time. Commit times come from `git log` and can be checked there. Nothing is backdated.

## Before the sprint

| When               | Evidence                                       | What                                                |
| ------------------ | ---------------------------------------------- | --------------------------------------------------- |
| 10 Dec 2026, 17:51 | Commit `a85b86a`                               | Empty starter template. No product code.            |
| 10–14 Dec 2026     | Planning documents kept outside the repository | Architecture, roadmap and readiness notes. No code. |

**Pre-existing Rentwell concepts (ideas only, no code reused):** digital property discovery, verified listings, landlord and tenant connections, AI-powered matching, neighbourhood insights, inspection coordination, rental payment and verification, administration and field-officer management, search and filtering. These are the owner's statement about the original Rentwell product. They cannot be verified from this repository, which has never been connected to it.

## During the sprint

| When                | Evidence                             | Contribution                                                                                                                                                                                                                                                                                                                                                               |
| ------------------- | ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 14 Dec, 16:24       | Owner's written authorization        | Build approved.                                                                                                                                                                                                                                                                                                                                                            |
| 14 Dec, 16:40       | Commit `32a52c8`                     | Conversational search in English and Pidgin; rule-based matching with explanations; grounded AI explanation; move-in cost breakdown and calculator; Fraud Shield warnings and risk check; neighbourhoods; compare; saved homes; basic search fallback; 14 rule tests.                                                                                                      |
| 14 Dec, 16:45       | Commit `b9bffb4`                     | Dedicated backend with 26 fictional listings and 6 area profiles; README; fixes found in testing.                                                                                                                                                                                                                                                                          |
| 14 Dec, 17:32       | Audit report                         | Read-only technical audit against the official criteria (54 of 85 estimated).                                                                                                                                                                                                                                                                                              |
| 14 Dec, 17:39–17:42 | Owner's written approvals            | Remediation plan approved; AI allowance decision; event name confirmed.                                                                                                                                                                                                                                                                                                    |
| 14 Dec, 17:42       | `app_settings` value in the database | Per-network AI allowance raised from 20 to 100 a day. Global limit kept at 500.                                                                                                                                                                                                                                                                                            |
| 14 Dec, 17:44       | Commit `41b1461`                     | Explanation check extended to amenities and areas; results-page reloads reuse the earlier answer; 17 new automated tests including a simulated AI outage; 42 unused template files and 34 unused packages removed; flagged package updated; formatting check passes.                                                                                                       |
| 14 Dec, 17:47       | Commit `0213895`                     | Repository documents: ARCHITECTURE, SPRINT_CONTRIBUTIONS, AI_DISCLOSURE, SECURITY, TEST_REPORT, CHANGELOG, DEMO_GUIDE, `.env.example`; README update.                                                                                                                                                                                                                      |
| 14 Dec, 18:29       | Owner's written approval             | Final optimization round approved.                                                                                                                                                                                                                                                                                                                                         |
| 14 Dec, 18:31–18:45 | Commit `079a655`                     | AI time limits with automatic basic search; burst protection; shared reuse of AI answers for identical requests; limit key no longer falls back to a cookie; unknown places and unrecorded features shown as unmet instead of ignored; database-side filter for search; colour contrast and page-structure fixes; 10 new automated tests (41 in total); documents updated. |
| 15 Dec, 18:02–18:06 | Commit `b46c9a7`                     | Saved homes capped per network as well as per browser, in one locked database step (deep security scan warning).                                                                                                                                                                                                                                                           |
| 15 Dec, 18:09       | Owner's written approval             | Final corrections and controlled publication approved.                                                                                                                                                                                                                                                                                                                     |
| 15 Dec, 18:14       | Commit `9bb705f`                     | Hand-typed number-only and malformed page addresses no longer show an error page; 3 new automated tests (44 in total); saved-homes cap re-tested and its limits documented.                                                                                                                                                                                                |
| 15 Dec, 18:19       | Commit `f77cd69`                     | Database error wording no longer reaches visitors (deep security scan warning of 18:17).                                                                                                                                                                                                                                                                                   |
| 15 Dec, 18:20       | Commit `83b6398`                     | Sitemap for the public address; live address in the README.                                                                                                                                                                                                                                                                                                                |
| 15 Dec, 18:21       | Publication                          | Published at <https://pixel-perfect-replay-51758.lovable.app> under the owner's authorization of 18:09.                                                                                                                                                                                                                                                                    |
| 15 Dec, 18:25       | TEST_REPORT.md                       | Published site tested once in a fresh browser without an account: all checks passed.                                                                                                                                                                                                                                                                                       |
| 15 Dec, 18:32       | Address renamed                      | Published address renamed to <https://rentwell-ai.lovable.app> at the owner's request; README, sitemap and `robots.txt` updated.                                                                                                                                                                                                                                           |
| 15 Dec, 18:39       | Final checks                         | 44 tests passed; deep scan of `12eaaa6`: no critical finding, 5 warnings recorded in SECURITY.md; published site re-tested at the new address. No code changed.                                                                                                                                                                                                            |

## Strongest sprint contributions

1. Conversational housing search in English and Nigerian Pidgin, with a working non-AI fallback.
2. Explanations grounded in database records: invented listings, amounts, amenities or areas are discarded.
3. Rentwell Fraud Shield: risky listings are never recommended, and any offer can be checked.
4. Full move-in cost: fees and deposits added to rent and compared with the renter's budget.

## In development

None.

## Proposed, not implemented

Accounts for renters and landlords; AI landlord listing assistant; verified listings and inspection records; verified neighbourhood facts; voice input; Efik and Ibibio; personalization; administration.

## Needs further testing

The published site beyond one visitor-journey run; Safari and Firefox; real phones; screen readers; a real AI service outage (a real timeout was tested, an outage only simulated); more than 100 simultaneous requests; any load on a production deployment.
