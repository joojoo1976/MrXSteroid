# Tool 074 — Release Gates and Evidence Tier

**Final status: NOT RELEASED — E3-local only.**

| Gate | Requirement | Status | Evidence / blocker |
| --- | --- | --- | --- |
| E0 | No unsupported clinical claim is presented as fact | PASS | 8 claims suppressed with E0/source null; N/A literals |
| E1 | Source inspection and R0 baseline preserved | PASS | 14 hashes, 8 byte copies, F1–F11 crosswalk |
| E2 | Deterministic unit/contract/component tests | PASS | 96/96 focused |
| E3 | Local integration: build, routes, browser, privacy | PASS (E3-local) | build 0, routes 5/5, browser 51/51, 0 health requests |
| E4 | Independent clinical review and sign-off (D-CLIN, D-C5) | **BLOCKED** | No authorized reviewer; Arabic referral wording not clinically approved |
| E5 | Deployed preview and production observation | **BLOCKED** | No deployment authorization; no preview URL |
| D-C4 | Approved legal/source pack for public claims | **BLOCKED** | AHA pages cited, but no legal/source-pack sign-off |
| D-W18 | Owner decision on History/Rating | **PENDING** | No approval; both surfaces absent |
| Owner | Explicit release acceptance | **BLOCKED** | No owner acceptance recorded |

## What E3-local does and does not mean

E3-local means the deterministic code, contracts, UI states, bilingual copy, privacy controls and local Chromium behaviour have been exercised and evidenced. It does **not** mean clinically validated, production-observed, independently reviewed or approved for release.

## Explicitly not performed

- No production deployment or preview.
- No database, Supabase, RLS, migration, storage or session write.
- No AI provider call containing a reading.
- No history, rating or account surface.
- No merge that rewrites or discards prior history.
- No force push, squash, rebase, reset or clean.

The hidden test suite and owner gates remain controlling. A green local build cannot convert E4/E5 to PASS.
