# Tool 069 — Evidence Manifest

- Evidence files: **48**
- Markdown documents: **15**
- Root JSON artifacts: **3**
- Logs: **5**
- Artifacts: **3**
- Screenshots: **20**
- Integrity files: **2** (`SHA256SUMS`, `VERIFY-LOG.txt`)

## Documents

| File | Purpose |
| --- | --- |
| `README.md` | Package index and verdict |
| `tool-069-r0-baseline.md` | R0 hashes and removed behavior |
| `tool-069-source-change-manifest.md` | 19-file source change manifest |
| `tool-069-design-decision.md` | Descriptive-only design decision |
| `tool-069-claims-suppression.md` | 15 suppressed E0 claims |
| `tool-069-contract-engine-pipeline.md` | Schema, engine, guards and output |
| `tool-069-ui-states-accessibility.md` | Five states, accessibility and GENIUS-12 |
| `tool-069-i18n-parity.md` | EN/AR key parity and RTL |
| `tool-069-test-matrix.md` | 63 tests, typecheck and lint |
| `tool-069-build-verification.md` | Production build and server |
| `tool-069-browser-verification.md` | 20-scenario browser matrix |
| `tool-069-atomic-ledger.md` | 60-row atomic ledger |
| `tool-069-release-gates.md` | E0–E5 and release gates |
| `tool-069-final-verification.md` | Git, scope and integrity |
| `tool-069-evidence-manifest.md` | This inventory |

## Root JSON

| File | Contents |
| --- | --- |
| `tool-069-r0-hashes.json` | Six original files, verified against `89e0fcc8` |
| `tool-069-source-hashes.json` | Nineteen committed files, verified against `a9740547` |
| `tool-069-claims-suppression.json` | Fifteen E0 claims with policy |

## Logs

| File | Result |
| --- | --- |
| `logs/tool-069-test-output.txt` | 8 files / 63 tests passed |
| `logs/tool-069-typecheck.txt` | Empty diagnostics, exit 0 |
| `logs/tool-069-lint.txt` | `LINT_EXIT=0` |
| `logs/tool-069-build.log` | `BUILD_EXIT=0`, route emitted |
| `logs/tool-069-browser-capture.txt` | 20 scenarios, `FAILURES=0` |

## Artifacts

| File | Contents |
| --- | --- |
| `artifacts/tool-069-browser-matrix.json` | Machine-readable 20-scenario matrix |
| `artifacts/tool-069-sample-export.csv` | Inspected 19-row CSV sample |
| `artifacts/tool-069-capture.mjs` | Reproducible CDP capture script |

## Screenshots

| File | Pixels | Size |
| --- | --- | ---: |
| `ar-desktop-empty.png` | 1440×3708 | 323.3 KiB |
| `ar-desktop-full.png` | 1440×3826 | 331.1 KiB |
| `ar-desktop-invalid.png` | 1440×3725 | 324.9 KiB |
| `ar-desktop-partial.png` | 1440×3708 | 324.0 KiB |
| `ar-flat-route.png` | 1440×3708 | 323.1 KiB |
| `ar-full-wide.png` | 1920×3826 | 341.0 KiB |
| `ar-mobile-empty.png` | 390×7075 | 330.7 KiB |
| `ar-mobile-full.png` | 390×7442 | 341.9 KiB |
| `ar-mobile-invalid.png` | 390×7092 | 332.1 KiB |
| `ar-mobile-partial.png` | 390×7075 | 331.2 KiB |
| `en-desktop-empty.png` | 1440×3779 | 336.1 KiB |
| `en-desktop-full.png` | 1440×3897 | 344.5 KiB |
| `en-desktop-invalid.png` | 1440×3796 | 337.8 KiB |
| `en-desktop-partial.png` | 1440×3779 | 335.8 KiB |
| `en-flat-route.png` | 1440×3779 | 336.1 KiB |
| `en-full-wide.png` | 1920×3897 | 354.9 KiB |
| `en-mobile-empty.png` | 390×7267 | 341.2 KiB |
| `en-mobile-full.png` | 390×7669 | 353.5 KiB |
| `en-mobile-invalid.png` | 390×7284 | 342.3 KiB |
| `en-mobile-partial.png` | 390×7267 | 340.9 KiB |

## Integrity

- `SHA256SUMS` lists every evidence file except itself and `VERIFY-LOG.txt`.
- `VERIFY-LOG.txt` records the verified count and zero mismatches.
- Re-running the verification after any evidence edit requires regenerating `SHA256SUMS`.

## Count check

`15 documents + 3 root JSON + 5 logs + 3 artifacts + 20 screenshots + 2 integrity files = 48`.
