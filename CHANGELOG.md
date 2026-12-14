# Changelog

Times are West Africa Time.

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
