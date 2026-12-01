# Tool 067 — R1–R8 canonical crosswalk

Tool: mrx.tool.067-estrogen-balance-calculator
Source commit: 622f3375259890fc6b0fa49c9ad8fb9ed41ff09d
Parent: f47188ea8b3e885abda6a07f42967ae3d8fb5e98 (sealed Tool 066)
R0 baseline: e8408c2e9c50b5fa00ab113ff119dc39e1b26812

| Rule | Scope in 067 | Applicable | PASS | Evidence |
|---|---|---:|---:|---|
| R1 | Identity, canonical EN/AR routes, legacy flat-route redirect, catalog placement | 4 | 4 | A01–A04; route-probe.json |
| R2 | Strict input, blank draft, T/E2 entry bounds, finite values, two-decimal precision, Arabic-Indic normalization | 7 | 7 | A05–A11; schema/contract/UI tests |
| R3 | Deterministic descriptive engine: x10 conversion, same-unit quotient, two-decimal rounding, divide-by-zero guard | 4 | 4 | A14–A17; engine tests |
| R4 | Strict result/output schemas, N/A extension, no bands/warnings/reference/confidence, provenance, nine findings, canonical envelope, thin adapter | 14 | 14 | A12–A13, A18–A29; pipeline tests |
| R5 | 066/068 manual links only; no automatic transfer; no history | 2 | 2 | A39, A49; browser hrefs; static scan |
| R6 | Five UI states, GENIUS-12 order, CORE-5, N/A boxes, CSV, export gate, arithmetic what-if | 12 | 12 | A30–A38, A40, A47–A48; browser evidence |
| R7 | EN/AR parity, RTL, accessibility, no persistence, no health network/AI, no defaults, safety copy | 7 | 7 | A41–A46, A50; browser + static scan |
| R8 | Exact-commit tests, tsc, ESLint, build, routes, browser, source governance | 10 | 10 | A51–A60; logs, manifests, SHA256SUMS |
| **Total** |  | **60** | **60** | **100% of applicable atomic requirements, E3-local** |

## Reading rule

The 60/60 score is applicable atomic completion at **E3-local only**. It is not E4 hosted runtime, E5 release, owner acceptance or clinical approval. Those are reported separately in tool-067-gate-status.md.

No requirement was removed from the denominator. No BLOCKED or PENDING item was converted to N/A. There are no PASS_WITH_GAP rows.

## Evidence class boundary

- E3-local: executed on the exact source commit in an isolated worktree, including production build, local production server, browser EN/AR desktop/mobile, tests, typecheck and lint.
- E4 blocked: no authorized SSO, hosted Preview or Deployment ID.
- E5 not run: no release action.
- Owner pending: no acceptance inferred.
