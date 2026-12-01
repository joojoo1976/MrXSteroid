# Tool 070 — Evidence Manifest

- Evidence files: **41**
- Markdown documents: **15**
- Root JSON artifacts: **3**
- Logs: **5**
- Artifact files: **10** (4 top-level + 6 R0 source copies)
- Screenshots: **6**
- Integrity files: **2** (`SHA256SUMS`, `VERIFY-LOG.txt`)

## Documents

| File | Purpose |
| --- | --- |
| `README.md` | Package index and verdict |
| `tool-070-r0-baseline.md` | R0 hashes and removed behavior |
| `tool-070-source-change-manifest.md` | 21-file source change manifest |
| `tool-070-design-decision.md` | Descriptive-only design decision |
| `tool-070-claims-suppression.md` | 15 suppressed E0 claims |
| `tool-070-contract-engine-pipeline.md` | Schema, engine, guards and output |
| `tool-070-ui-states-accessibility.md` | Five states, accessibility and GENIUS-12 |
| `tool-070-i18n-parity.md` | EN/AR key parity and RTL |
| `tool-070-test-matrix.md` | 76 focused and 839 regression tests |
| `tool-070-build-verification.md` | Production build and server |
| `tool-070-browser-verification.md` | 16-scenario browser matrix |
| `tool-070-atomic-ledger.md` | 60-row atomic ledger |
| `tool-070-release-gates.md` | E0–E5 and release gates |
| `tool-070-final-verification.md` | Git, scope and integrity |
| `tool-070-evidence-manifest.md` | This inventory |

## Root JSON

| File | Contents |
| --- | --- |
| `tool-070-r0-hashes.json` | Six original files, verified against `c8063bce` |
| `tool-070-source-hashes.json` | Twenty-one committed files, verified against `d249641c` |
| `tool-070-claims-suppression.json` | Fifteen E0 claims with policy |

## Logs

| File | Result |
| --- | --- |
| `logs/tool-070-test-output.txt` | 9 files / 76 tests passed |
| `logs/tool-070-typecheck.txt` | Empty diagnostics, `TSC_EXIT=0` |
| `logs/tool-070-lint.txt` | `LINT_EXIT=0` |
| `logs/tool-070-build.log` | `BUILD_EXIT=0`, 505/505 pages |
| `logs/tool-070-regression-056-070.txt` | 105 files / 839 tests passed, `REG_EXIT=0` |

## Artifacts

| File | Contents |
| --- | --- |
| `artifacts/tool-070-browser-matrix.json` | Machine-readable 16-scenario / 58-check matrix |
| `artifacts/tool-070-sample-export.csv` | Inspected 19-row CSV sample |
| `artifacts/tool-070-capture.mjs` | Reproducible CDP capture script |
| `artifacts/tool-070-i18n-parity.json` | EN/AR key parity result |
| `artifacts/tool-070-r0-source/` | Six original source copies |

## Screenshots

| File | Pixels | Size |
| --- | --- | ---: |
| `tool-070-en-empty.png` | 1280×3792 | 338.6 KiB |
| `tool-070-en-full.png` | 1280×3910 | 346.1 KiB |
| `tool-070-ar-empty.png` | 1280×3708 | 329.5 KiB |
| `tool-070-ar-full.png` | 1280×3826 | 337.8 KiB |
| `tool-070-en-mobile-full.png` | 390×7836 | 364.4 KiB |
| `tool-070-ar-mobile-full.png` | 390×7557 | 355.9 KiB |

## Integrity

- `SHA256SUMS` lists every evidence file except itself and `VERIFY-LOG.txt`.
- `VERIFY-LOG.txt` records the verified count and zero mismatches.
- Re-running the verification after any evidence edit requires regenerating `SHA256SUMS`.

## Count check

`15 documents + 3 root JSON + 5 logs + 10 artifacts + 6 screenshots + 2 integrity files = 41`.
