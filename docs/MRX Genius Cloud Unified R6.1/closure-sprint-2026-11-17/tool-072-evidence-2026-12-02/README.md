# Tool 072 — Systemic Inflammation Calculator evidence pack

| Field | Value |
|---|---|
| Tool | `mrx.tool.072-systemic-inflammation-calculator` |
| Branch | `feat/tool-072-systemic-inflammation` |
| Baseline | `1c48fe57f5084a9df45de736f8f09eb8b56c69de` |
| Evidence date | 2026-12-02 |
| Implementation | Descriptive observation record; no clinical model |
| Focused tests | 62 / 62 PASS |
| Affected regression | 113 / 113 PASS |
| TypeScript / ESLint / Build | PASS / PASS (0 errors) / PASS |
| Evidence level | E3-local; local browser evidence only |
| Release | **NOT RELEASED** |
| Owner acceptance | **PENDING** |

## Contents

| Path | Purpose |
|---|---|
| `tool-072-r0-crosswalk-2026-12-02.md` | R0 baseline, historical reconciliation, source/unit review, P1–P10 crosswalk |
| `tool-072-r0-hashes.json` | Initial 12-file baseline hashes |
| `artifacts/tool-072-r0-source/` | Byte copies of the seven primary baseline files |
| `tool-072-source-manifest.json` | 21 changed files, baseline and final SHA-256 |
| `tool-072-before-after-sha.csv` | Flat before/after hash table |
| `tool-072-claims-suppression.md` | Fifteen E0 claims |
| `tool-072-i18n-parity.json` | EN/AR key parity |
| `tool-072-test-matrix.md` | Executed tests and commands |
| `tool-072-atomic-ledger.md` | 70-row ledger, 62 PASS(E3), actual denominator |
| `tool-072-browser-verification.md` | Browser scenarios and results |
| `artifacts/tool-072-browser-matrix.json` | Machine-readable browser matrix |
| `screenshots/` | EN/AR desktop and mobile screenshots |
| `tool-072-evidence-manifest.md` | Evidence inventory and SHA-256 |
| `SHA256SUMS` | Byte-integrity list |
| `tool-072-closure-report.md` | Final cycle report and gates |
| `logs/` | Raw test, typecheck, lint, build and server logs |

## Non-claims

- No clinical inflammation score, risk band, hs-CRP interpretation, recommendation, warning, reference range or confidence is produced.
- No value is persisted, auto-drafted, sent to an AI provider, written to a bio-dashboard, or shared with an external service.
- `E3-local` is not `E4` production evidence; `E4` here is a local browser run only.
- This pack does not claim full-repository suite success. The focused and affected-regression suites were executed.
- No deployment, database, migration, RLS or Supabase action was performed.
