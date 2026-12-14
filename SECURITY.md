# Security

Review date: 14 December 2026. Scope: this hackathon edition only. All tests were non-destructive and used demonstration data.

## Results

| Check                                       | Result                                             |
| ------------------------------------------- | -------------------------------------------------- |
| Automated security scan, basic              | No issues found                                    |
| Automated security scan, deep code analysis | No findings                                        |
| Database linter                             | 3 informational notes, all intentional (see below) |
| Secrets in code and full git history        | None found                                         |
| Production package advisories               | None after updating `ws` to 8.23.2                 |
| Developer-only package advisories           | 2 open (see below)                                 |

## Protections in place

- **Secrets** stay on the server. The repository holds only public identifiers in `.env`.
- **Database access:** row-level security on all five tables. The public can read `properties` and `neighbourhoods` and write nothing. `ai_usage`, `app_settings` and `saved_properties` have no public rule and no public grant; only server code reaches them. Writes from an outside caller were tested and rejected.
- **Input validation** on the server for every server function (length limits, listing code pattern).
- **Cross-site request protection** on server functions.
- **Prompt manipulation:** renter text is passed to the AI as marked data, the AI may only fill in a fixed form, and the explaining step never sees renter text. Tested by an automated test and a manual attempt.
- **AI output:** explanations are rendered as plain text and discarded if they mention a listing code, amount, amenity or area that is not in the records.
- **Usage limits:** 100 AI requests per network per day and 500 per day overall, enforced in one locked database transaction. Tested with 20 simultaneous requests: exactly the allowed number used AI.
- **Personal data:** none collected. There are no accounts and no uploads. The app stores an anonymous cookie for saved homes and a one-way scrambled network address for the daily limit.

## Open items

| Level         | Item                                                                                                                                                        |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Low           | The per-network allowance can be shared by many people on one network, and reset by changing network. It is a demonstration control, not abuse-proof.       |
| Low           | AI calls have no time limit, so a slow AI service means a long wait before fallback.                                                                        |
| Low           | `esbuild` (moderate) and `minimatch` (low) advisories in developer tools only. They are not part of the running app.                                        |
| Informational | The database linter notes that three tables have row-level security on with no rule. This is the intended lock: no public access at all.                    |
| Informational | The visitor cookie uses `SameSite=None; Secure; HttpOnly` so it works inside the preview frame. Server functions are protected against cross-site requests. |

## Not tested

Penetration testing by a third party; load or denial-of-service resistance; the published site.

## Reporting

Report a concern to the project owner, JIVU & CO.
