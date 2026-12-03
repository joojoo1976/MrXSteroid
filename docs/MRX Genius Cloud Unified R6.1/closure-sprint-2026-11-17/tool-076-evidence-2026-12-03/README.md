# Tool 076 — Evidence Package (Blocked Cycle)

**Tool:** `mrx.tool.076-blood-viscosity-calculator`  
**Baseline:** `dfef7933e3524aad93a1bfafdb2331dc0ff678a1`  
**Date:** 2026-12-03  
**Verdict:** **BLOCKED — NOT IMPLEMENTED, NOT RELEASED.**  
**Atomic ledger:** 0 PASS / 28 applicable = **0.00%**.

## Start here

1. `tool-076-implementation-gate.md` — why production work stopped.
2. `tool-076-r0-baseline-2026-12-03.md` — fresh baseline.
3. `tool-076-r5-source-reconciliation.md` — scientific review and model rejection.
4. `D-BATCH36-decision-request.md` — the authorization needed next.
5. `tool-076-closure-report.md` — final status.

## Contents

| Path | Purpose |
|---|---|
| `tool-076-r0-baseline-2026-12-03.md` | R0 source, identity, routes, tests, historical context |
| `artifacts/tool-076-r0-hashes.json` | Baseline SHA-256 for seven sources plus identity files |
| `tool-076-r5-source-reconciliation.md` | Five-source scientific review, legacy audit, safe descriptive scope |
| `tool-076-source-register.md` | Citations, limits and provenance status |
| `tool-076-original-r6.1-crosswalk.md` | 30 original requirements, no denominator reduction |
| `tool-076-test-plan.md` | Planned atomic and browser tests, explicitly not executed |
| `tool-076-claims-suppression.md` + `.json` | 10 E0 suppressed claims |
| `tool-076-atomic-ledger.md` + `.csv` + `.json` | 0/28 blocked ledger |
| `tool-076-release-gates.md` | E0–E5 and owner/release status |
| `tool-076-closure-report.md` | Final blocked-cycle verdict |
| `tool-076-implementation-gate.md` | Batch 36 evidence and waiver search |
| `D-BATCH36-decision-request.md` | Owner decision request |
| `logs/baseline-focused.log` | Read-only baseline 25/25 tests |
| `SHA256SUMS.txt` | Integrity manifest |
| `VERIFY-LOG.txt` | Hash verification transcript |

## Honesty boundaries

- No production code, schema, adapter, component, i18n or route was changed.
- No tool-specific test, browser run, typecheck, lint or build is claimed.
- The legacy synthetic viscosity model is not validated by this package.
- The 0.00% is a blocked-gate result, not a release score and not a claim that no work was done.
- No PR or merge was performed for a blocked partial tool.
