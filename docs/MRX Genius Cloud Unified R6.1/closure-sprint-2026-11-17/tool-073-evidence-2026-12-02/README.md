# Tool 073 Evidence Pack

Tool: `mrx.tool.073-immune-system-optimizer`  
Baseline: `e17e03c412020d8e8f1103029e22f46d81d573c3`  
Evidence tier: **E3-local**  
Ledger: **65 / 71 = 91.55%** (0 PASS_WITH_GAP)  
Release: **NOT RELEASED** — E4/E5/Owner pending

## Contents

| File | Purpose |
| --- | --- |
| `tool-073-r0-hashes.json` | SHA-256 and bytes for the 12 baseline files |
| `tool-073-r0-crosswalk-2026-12-02.md` | Legacy F1–F11 audit and P1–P10 verdicts |
| `artifacts/tool-073-r0-source/` | Byte copies of the 7 primary legacy files |
| `tool-073-source-manifest.json` | Before/after source identity, 27 files |
| `tool-073-source-before-after.csv` | Same manifest in CSV |
| `tool-073-change-impact-catalog-count.md` | Why 264/4 became 268/0 in tests only |
| `tool-073-design-decision.md` | Why the score is retired |
| `tool-073-claims-suppression.{json,md}` | 16 E0 claims suppressed |
| `tool-073-i18n-parity.{json,md}` | 143/143 EN-AR parity |
| `tool-073-privacy-boundary.md` | Data flow and network boundary |
| `tool-073-test-matrix.md` | Focused, scoped and full-suite results |
| `tool-073-browser-verification.md` | 16 scenarios / 59 checks |
| `tool-073-atomic-ledger.{csv,md}` + summary | Independent 71-row ledger |
| `tool-073-release-gates.{json,md}` | E3-local gate position |
| `tool-073-closure-report.md` | Final source-closure report |
| `tool-073-verification-summary.md` | Commands and outcomes |
| `tool-073-merge-verification.md` | PR, merge commit and merge-tree regression |
| `sha256sums.txt` | Hashes for every evidence file |
| `logs/` | Raw command logs |
| `artifacts/` | Browser matrix, route matrix, capture script |
| `screenshots/` | EN/AR desktop and mobile captures |
| `downloads/` | 18-row exported observation CSV |

## Reading rule

`PASS_WITH_GAP` is not used. `FAIL_BASELINE` is not PASS. `PENDING` and `BLOCKED` are not N/A. No denominator was reduced.
