# Tool 066 — R1–R8 canonical crosswalk

Tool: `mrx.tool.066-estrogen-sensitivity-manager`
Source commit: `7dacdefe4d83fff5418e539667be7e1ad8c7f4fb`
Parent: `52e036c9f05523251141fa7943da98aba4c0b6c0` (065 seal + score reconciliation)
R0 baseline: `e8408c2e9c50b5fa00ab113ff119dc39e1b26812`

| Rule | Scope in 066 | Applicable | PASS | Evidence |
|---|---|---:|---:|---|
| R1 | Canonical identity, title, slug, category, order, EN/AR routing, legacy redirect | 8 | 8 | `tool-066-requirements-ledger.csv` A-01..A-08; `route-probe.json` |
| R2 | Strict input: optional E2 context, four symptom items, ranges, enums, precision, Arabic-Indic digits, no zero coercion | 10 | 10 | B-01..B-10; schema/contract/UI tests |
| R3 | Deterministic descriptive engine: verbatim echo and four-domain count, no weighting or total score | 8 | 8 | C-01..C-08; engine/pipeline tests |
| R4 | Strict result schema and explicit N/A extension: pattern, score, E2 interpretation, band, status, assessment, prediction, recommendation, range, confidence, 17 claims | 12 | 12 | D-01..D-12; `browser-evidence.json` |
| R5 | Full history integration: 065/067 manual links, clean 056–065 regression, no automatic transfer | 2 | 2 | F-09, J-02; `tool-066-r5-history.md`; `historical-056-065-tests.log` |
| R6 | UI states, GENIUS-12 order, CORE-5 mapping, export gate | 19 | 19 | E-01..E-08, F-01..F-12; `tool-066-genius-core-crosswalk.md` |
| R7 | EN/AR parity, RTL/LTR, accessibility, privacy/no storage/no AI/no DB/no transfer | 14 | 14 | G-01..G-06, H-01..H-08; browser snapshots and source scan |
| R8 | Tests, typecheck, lint, production build, routes, browser evidence, R0/R5/evidence governance | 14 | 14 | I-01..I-12, J-01, J-03; logs and `SHA256SUMS` |
| **Total** |  | **87** | **87** | **87/87 = 100% of applicable requirements** |

## Reading rule

The 87/87 result is **applicable-requirement completion only**. It is not E4, E5, Owner Acceptance or Release completion. Those gates are reported separately in `tool-066-gate-status.md`.

No requirement was removed from the denominator. No BLOCKED or PENDING item was converted to N/A. No PASS_WITH_GAP row exists for 066.
