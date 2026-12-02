# Tool 072 — Closure Report

| Field | Value |
|---|---|
| Tool | `mrx.tool.072-systemic-inflammation-calculator` |
| Branch | `feat/tool-072-systemic-inflammation` |
| Baseline | `1c48fe57f5084a9df45de736f8f09eb8b56c69de` |
| Source commit | `60a55603dbea5aa18db6e146bc198cd2b4c8efe1` |
| Evidence date | 2026-12-02 |
| Implementation | Descriptive observation record |
| Verified completion | 62 / 70 rows = 88.57% |
| Release | **NOT RELEASED** |

## What was built

Tool 072 now records five observations exactly as entered: optional hs-CRP in mg/L, waist circumference in cm, usual sleep hours per night, smoking/heavy-alcohol status and chronic joint-pain status. It returns no inflammation score, risk band, hs-CRP context, recommendation, warning, reference range, confidence or clinical assessment.

The six-stage path is enforced:

```
Strict Input → Validated Input → Deterministic Engine → Full Result Validation
→ Descriptive Validation → Canonical ToolOutput
```

Failures return `{ ok: false, error }`; the raw engine result is never returned. Empty hs-CRP remains `null` and is displayed as `NOT_PROVIDED`; it is never converted to zero or a default.

## Source and unit review

| Input | Unit | Source | Treatment |
|---|---|---|---|
| hs-CRP | mg/L | User-reported laboratory value (optional) | Echoed; no interpretation |
| Waist circumference | cm | Self-measured | Echoed; not an inflammation measurement |
| Sleep | hours/night | Self-reported usual duration | Echoed; not a biomarker |
| Smoking/heavy alcohol | yes/no | Self-report | Echoed; not an inflammation test |
| Chronic joint pain | yes/no | Self-report | Echoed; symptom only |

The legacy `10 + CRP + Waist + Sleep + Lifestyle + Joint Pain` formula has no approved clinical model and is not implemented in any form. No coefficient, boundary or band was changed to manufacture a replacement score.

## Historical reconciliation

- Historical Tool201 classification **D** ("No inflammation estimate or diagnosis") is consistent with this record-only implementation.
- R5 B36 was `BLOCKED` pending "Batch 35 accepted". Batch 35 / Tool 071 closed before this cycle, so the **sequencing** blocker is removed; this removal is not an acceptance of Tool 072.
- The older B36 status did not override the newer Tool 072 directive. The decision source is recorded in `tool-072-r0-crosswalk-2026-12-02.md`.
- The earlier forensic audit status `PARTIAL`/`E2` and its unverified formula were not treated as approval.

## Suppressed claims

Fifteen claims (`C-072-01..15`) are suppressed at E0 and listed in `tool-072-claims-suppression.md`. The result carries `claims_suppressed: 15`, `reference_range: null`, `confidence: null` and `dataQuality: not_assessed`.

## Verification

| Check | Result |
|---|---|
| Focused Tool 072 | 8 files, **62/62 PASS** |
| Affected regression | 9 files, **113/113 PASS** |
| TypeScript | exit 0 |
| Scoped ESLint | exit 0, 0 errors |
| Production build | exit 0, 505 static pages |
| Routes | 5/5 (EN/AR 200, legacy 308, unknown 404) |
| Browser | 16 scenarios, **59/59 checks**, 0 console errors |
| Ledger | 62 PASS(E3) / 70 rows, 8 gates unverified |

Raw logs are under `logs/`; the machine-readable summary is `tool-072-verification-summary.json`.

## Evidence level

This cycle reaches **E3-local**. The headless browser run is local evidence, not a production or preview E4 deployment. E5 independent audit has not run.

## Gates

| Gate | Status |
|---|---|
| D-CLIN specialist sign-off | OPEN |
| D-C4 approved source pack for any model | OPEN |
| D-C5 referral wording | OPEN |
| D-W18 history/rating | OPEN |
| E4 production/preview | NOT RUN |
| E5 independent audit | NOT RUN |
| Owner acceptance | PENDING |
| Release | NOT RELEASED |

## Privacy

No health value is written to storage, Supabase, a bio-dashboard, an auto-draft, an AI provider or any external service. The browser run recorded 54 requests, zero containing an entered health value; the two external requests were site-shell resources (`noise.svg`, `ipapi.co`).

## Scope exclusions

No deploy, database, migration, RLS or Supabase action was performed. No full-repository suite result is claimed. No prior branch, evidence file or history was removed.
