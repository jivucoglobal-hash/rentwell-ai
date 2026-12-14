# Test report

All results below were produced on 14 December 2026 (West Africa Time) against the private preview and the dedicated demonstration backend. Only tests that were actually run are listed.

## How to run the automated tests

```sh
bun install
bun run test        # 31 tests
bun run lint        # formatting and code rules
```

## Automated tests (17:47)

| Suite                                                                      | Tests  | Result        |
| -------------------------------------------------------------------------- | ------ | ------------- |
| `src/test/rentwell-rules.test.ts` — costs, request reading, matching, risk | 13     | Passed        |
| `src/test/search-server.test.ts` — server search path with the AI stubbed  | 17     | Passed        |
| `src/test/app-routing.test.tsx`                                            | 1      | Passed        |
| **Total**                                                                  | **31** | **31 passed** |

Covered by the server search tests: AI answer used; renter text confined to the marked data block; invented price, listing, amenity and area each discarded; simulated AI outage; unreadable AI answer; explanation failure; per-network and global limits; usage check failure; off-topic text; unavailable and flagged listings never recommended; reload cache.

Other checks: type check passed; formatting check 0 errors (2 warnings about development hot-reload, no effect on the app).

## Browser tests (Chromium, 17:44, after the last code change)

| Test                                                                   | Result                                                                                       |
| ---------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Owner's example request (student, self-contained, ₦350,000, transport) | Passed. AI mode, 5 matches, top match meets every requirement, fee note shows ₦380,000 total |
| Fraud Shield on results                                                | Passed. ₦150,000 listing left out with its warning signs                                     |
| Listing page cost table                                                | Passed. ₦300,000 + ₦30,000 + ₦30,000 + ₦20,000 = ₦380,000                                    |
| Save a home and see it on the saved page                               | Passed                                                                                       |
| Calculator example                                                     | Passed. ₦470,000 total, ₦20,000 short of ₦450,000                                            |
| Risk check                                                             | Passed. "High caution advised"; below-range price detected                                   |
| Compare two homes                                                      | Passed                                                                                       |
| Neighbourhoods                                                         | Passed. Unknown facts show "Information not yet verified"                                    |
| Browse filters and empty result                                        | Passed                                                                                       |
| Unavailable listing, missing listing, unknown page                     | Passed                                                                                       |
| Nine pages at 1280px and 390px                                         | Passed. All load, no sideways scrolling                                                      |
| Internal links                                                         | 41 checked, 0 broken                                                                         |
| Reload of a results page                                               | Passed. 1 search call on first load, 0 on reload, same result                                |

Run earlier the same day (16:40–16:45) and not repeated since: Pidgin request; request nothing can satisfy; off-topic text; manipulation attempt; writes from an outside caller rejected.

## Limit test under simultaneous requests (17:43)

Setup: global limit temporarily set to 13 with 8 requests already used that day, leaving 5. Twenty searches were started at the same moment from one browser.

| Measure                                                   | Result                |
| --------------------------------------------------------- | --------------------- |
| Searches answered in AI mode                              | 5                     |
| Searches answered in basic mode with the "used up" notice | 15                    |
| Matches shown in basic mode                               | 5 on every page       |
| Requests counted in the database afterwards               | 13, exactly the limit |
| Time for all 20 to finish                                 | 13.0 seconds          |

The limit was restored to 500 afterwards. This is the only concurrency measurement made; it is not a load test.

## Fresh-copy installation test (17:45)

A clean copy of the repository was installed and run without any private keys.

| Step            | Result                                                                     |
| --------------- | -------------------------------------------------------------------------- |
| `bun install`   | Passed                                                                     |
| `bun run test`  | Passed, 31 of 31                                                           |
| `bun run build` | Passed                                                                     |
| Listings page   | Passed, 26 listings                                                        |
| Search          | Passed in basic mode, 5 matches, with the notice that AI could not be used |
| Calculator      | Passed                                                                     |
| Save a home     | **Does not work without the server key** (expected)                        |

## Security checks

See SECURITY.md. Basic and deep scans: no findings.

## Not tested

- The published site (not yet published).
- Safari, Firefox and real phones (Chromium only, at phone width).
- Screen readers and full keyboard use.
- A real AI service outage (simulated in automated tests only).
- More than 20 simultaneous requests.
