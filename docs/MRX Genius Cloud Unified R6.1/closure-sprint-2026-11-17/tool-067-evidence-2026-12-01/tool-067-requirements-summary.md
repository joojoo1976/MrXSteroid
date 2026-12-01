# Tool 067 — atomic requirements summary

Date: 2026-12-01
Source commit: 622f3375259890fc6b0fa49c9ad8fb9ed41ff09d
Branch: feat/tool-067-estrogen-balance-calculator

## Denominator rule declared before scoring

An atomic requirement is a locally executable or locally verifiable R6.1 requirement. The denominator includes every such requirement, including any that failed or had a gap. There are **no N/A rows in the atomic denominator**.

External gates are not rewritten into local PASS rows:
- **E4 hosted runtime / deployment**: BLOCKED — no authorized SSO, Preview or Deployment ID.
- **E5 release**: NOT RUN.
- **Owner/specialist acceptance**: PENDING.

This is the same separation used by 066. It is a declared evidence class boundary, not a denominator adjustment.

## Scores

| Metric | Value |
|---|---:|
| Applicable atomic requirements | 60 |
| PASS (E3-local) | 60 |
| PASS_WITH_GAP | 0 |
| BLOCKED atomic | 0 |
| N/A atomic | 0 |
| Strict score: 100 x PASS / Applicable | **100.00% E3-local** |
| Inclusive score (same denominator) | **100.00% E3-local** |
| E4 | **BLOCKED** |
| E5 | **NOT RUN** |
| Owner review | **PENDING** |
| Release status | **NOT RELEASED** |

The 100.00% is explicitly **E3-local**, not E4, not E5 and not owner acceptance. It does not assert clinical correctness or production release.

## Evidence classes

- TEST: 42 focused 067 tests plus 37 shared tests, all passing in the clean exact-commit worktree.
- BUILD: next build exit 0 with BUILD_ID 8__ifZf0CoYevHF_CAGP-; tsc and scoped ESLint exit 0.
- BROWSER: 20 phase snapshots across EN/AR and 1440/390, no failures, no health-data network, no storage leak.
- STATIC: source scans, hashes, claims register, i18n parity.

## Files

- tool-067-requirements-ledger.csv — 60 atomic rows.
- exact-commit-tests.log — 79/79.
- focused-tests-067.log — 42/42.
- shared-tests-067.log — 37/37.
- isolated-tree-build-result.log — exit 0 and BUILD_ID.
- tsc-067.log, eslint-067.log — exit 0.
- browser-evidence.json — 0 failures.
