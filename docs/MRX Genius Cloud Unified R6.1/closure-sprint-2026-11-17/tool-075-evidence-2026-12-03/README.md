# Tool 075 — Arterial Health Manager Evidence

**Status:** E3-local, **NOT RELEASED**  
**Baseline:** `27dadc89d9dd2068369dc408819d91b4a7076e98`  
**Branch:** `feat/tool-075-arterial-health-manager`

## Result

- Fabricated arterial risk score, stiffness bands, defaults, auto-draft, Bio-Dashboard, AI shell and fake 1970 timestamp removed.
- Replaced by a strict single-record arithmetic record with explicit N/A outcomes.
- Focused tests: **76/76**.
- Browser: **66/66** checks, 0 console errors, 0 sensitive requests.
- Ledger: **65 PASS / 1 FAIL_BASELINE / 4 BLOCKED / 1 PENDING / 0 PASS_WITH_GAP = 91.55% E3-local**.
- Full suite is **not green**; it is recorded as FAIL_BASELINE.

## Read first

1. [Closure report](tool-075-closure-report.md)
2. [Atomic ledger](tool-075-atomic-ledger.md)
3. [Browser verification](tool-075-browser-verification.md)
4. [Regression diff](tool-075-regression-diff.md)
5. [Release gates](tool-075-release-gates.md)
6. [Evidence index](tool-075-evidence-index.md)

## Open gates

E4 clinical review, E5 deployed preview, D-C4 legal/source-pack, W18 History/Rating decision and owner release acceptance remain open. No part of this directory is release approval.
