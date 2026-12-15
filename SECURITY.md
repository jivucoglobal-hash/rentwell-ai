# Security

Review date: 14 December 2026, repeated at 18:43 WAT after the final optimization round; scans repeated on 15 December 2026. Scope: this hackathon edition only. All tests were non-destructive and used demonstration data.

## Results

| Check                                       | Result                                                                                                                                                                 |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Automated security scan, basic              | No issues found                                                                                                                                                        |
| Automated security scan, deep code analysis | 15 December, 18:17 WAT: no critical finding, 2 warnings. One fixed (database wording in an error message); one open and accepted (see "Limits of the saved-homes cap") |
| Database linter                             | 3 informational notes, all intentional (see below)                                                                                                                     |
| Secrets in code and full git history        | None found                                                                                                                                                             |
| Production package advisories               | None after updating `ws` to 8.23.2                                                                                                                                     |
| Developer-only package advisories           | 2 open (see below)                                                                                                                                                     |

## Protections in place

- **Secrets** stay on the server. The repository holds only public identifiers in `.env`.
- **Database access:** row-level security on all seven tables. The public can read `properties` and `neighbourhoods` and write nothing. `ai_usage`, `ai_burst`, `ai_search_cache`, `app_settings` and `saved_properties` have no public rule and no public grant; only server code reaches them. Writes from an outside caller were tested and rejected.
- **Input validation** on the server for every server function (length limits, listing code pattern).
- **Cross-site request protection** on server functions.
- **Prompt manipulation:** renter text is passed to the AI as marked data, the AI may only fill in a fixed form, and the explaining step never sees renter text. Tested by an automated test and a manual attempt.
- **AI output:** explanations are rendered as plain text and discarded if they mention a listing code, amount, amenity or area that is not in the records.
- **Usage limits:** 100 AI requests per network per day and 500 per day overall, enforced in one locked database transaction. Tested with 20 simultaneous requests: exactly the allowed number used AI.
- **Burst protection:** at most 30 AI requests per network per minute (adjustable), checked in the same locked transaction. Tested with the limit lowered to 3 and 10 simultaneous requests: 3 reached the AI, 7 were answered by basic search with a clear notice.
- **Limit key:** the caller's network address, one-way scrambled. A cookie is never used for limits, because a caller can discard it. A test found that simultaneous first visits could each receive a fresh allowance when the address was unknown; such callers now share one allowance.
- **Duplicate requests:** an identical request within 30 minutes is served from a stored answer, with no AI call. Stored under a fingerprint; the renter's text is not kept.
- **AI time limit:** AI calls are cancelled after 10 seconds (reading) and 8 seconds (explanation), then basic search or rule-based explanations take over.
- **Personal data:** none collected. There are no accounts and no uploads. The app stores an anonymous cookie for saved homes and a one-way scrambled network address for the daily limit and the saved-homes cap.
- **Saved homes:** capped at 50 per browser and 500 per network in one locked database step, so dropping the cookie does not give a fresh allowance (deep scan warning of 15 December 2026, fixed the same day).

- **Error messages:** when the database refuses a request, visitors see a short plain message; the database's wording is written to the server log only (deep scan warning of 15 December 2026, fixed the same day).

## Limits of the saved-homes cap

The cap limits how many rows one source can add to the database. It is a volume control for a demonstration, not an identity check.

- People on one network (a campus, an office, a mobile carrier that shares addresses) share the 500 allowance. If it is used up, others on that network cannot save until homes are removed; they can still search, browse, compare and calculate.
- Someone who changes network and clears their cookie gets a fresh allowance, so a determined caller with many networks is not stopped.
- Where the server cannot see a network address, all such visitors share one key and one allowance.
- A saved list still belongs to the browser cookie. Clearing cookies loses the list; the rows stay in the database and keep counting towards the network's allowance. There is no automatic clean-up.
- Both numbers are settings (`saved_limit_per_visitor`, `saved_limit_per_network`) and can be changed without a code change.

## Open items

| Level         | Item                                                                                                                                                                                                             |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Low           | The per-network allowance can be shared by many people on one network, and reset by changing network. It is a demonstration control, not abuse-proof.                                                            |
| Low           | These are simple database-backed limits for a demonstration. There is no bot detection or challenge, and a caller using many networks is held only by the 500 global limit, which they could use up for the day. |
| Low           | Judges on one network share the per-network limits. 30 a minute and 100 a day were chosen to leave room for a panel; both can be raised in `app_settings`.                                                       |
| Low           | `esbuild` (moderate) and `minimatch` (low) advisories in developer tools only. They are not part of the running app.                                                                                             |
| Low           | The saved-homes cap has the limits listed above.                                                                                                                                                                 |
| Informational | The database linter notes that private tables have row-level security on with no rule. This is the intended lock: no public access at all.                                                                       |
| Informational | The visitor cookie uses `SameSite=None; Secure; HttpOnly` so it works inside the preview frame. Server functions are protected against cross-site requests.                                                      |

## Not tested

Penetration testing by a third party; load or denial-of-service resistance. On the published site only the visitor journey was tested; the limit and timeout tests were run on the development preview.

## Reporting

Report a concern to the project owner, JIVU & CO.

## Deep security scan of 15 December 2026, 18:37 (commit `12eaaa6`)

No critical finding. Five warnings, all left open and none corrected:

| Warning                                                                      | Assessment                                                                                                                                                                                                                              |
| ---------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A caller who makes new cookies can pass the 50-per-browser cap               | Accepted: the 500-per-network cap still applies (tested). The list holds only codes of fictional listings.                                                                                                                              |
| Anyone who knows another visitor's cookie value can read their saved homes   | Accepted for a demonstration without accounts: the value is a random 36-character identifier kept in a cookie that page scripts cannot read; it is not shown anywhere. The list holds only codes of fictional listings.                 |
| Anyone who knows another visitor's cookie value can remove their saved homes | Same as above.                                                                                                                                                                                                                          |
| A caller could send a false network address to avoid the AI limits           | Tested on the published site at 18:40: a made-up forwarded address was ignored (the search counted under the real address) and a made-up `cf-connecting-ip` header was refused (403). The 500-per-day platform cap applies in any case. |
| A caller could make searches count against another visitor                   | Same test: the false address was not used. Visitors who genuinely share one network share one allowance, by design.                                                                                                                     |

A product with real users would need accounts to close the cookie-based warnings.
