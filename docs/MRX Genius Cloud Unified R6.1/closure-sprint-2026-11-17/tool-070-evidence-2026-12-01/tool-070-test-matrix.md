# Tool 070 — Test Matrix

## Focused verification

| Suite | Files | Tests | Result | Log |
| --- | ---: | ---: | --- | --- |
| 070 schema | 1 | 10 | PASS | `logs/tool-070-test-output.txt` |
| 070 engine | 1 | 10 | PASS | `logs/tool-070-test-output.txt` |
| 070 contract | 1 | 12 | PASS | `logs/tool-070-test-output.txt` |
| 070 pipeline | 1 | 8 | PASS | `logs/tool-070-test-output.txt` |
| 070 i18n | 1 | 5 | PASS | `logs/tool-070-test-output.txt` |
| 070 UI | 1 | 7 | PASS | `logs/tool-070-test-output.txt` |
| 066–070 adapters | 1 | 5 | PASS | `logs/tool-070-test-output.txt` |
| AI suppression | 1 | 12 | PASS | `logs/tool-070-test-output.txt` |
| Manifest exemption | 1 | 7 | PASS | `logs/tool-070-test-output.txt` |
| **Total** | **9** | **76** | **PASS** | `TEST_EXIT=0` |

The 070-specific files contain **52** tests. The three shared files add **24** tests that cover the batch envelope, the no-AI boundary and the manifest exemption.

## Regression 056–070

| Metric | Value |
| --- | ---: |
| Test files | 105 |
| Tests | 839 |
| Passed | 839 |
| Failed | 0 |
| Exit code | 0 |
| Duration | 50.51 s |

The suite covers 056–070 engines, schemas, contracts, pipelines, UI, adapters, i18n, manifest, AI suppression and P-03 gates. One stale 069 header-preferences test that still expected the removed hepatic score was updated to the descriptive 069 record before this run; the 069 production code and evidence were not changed.

## Static checks

| Check | Result | Log |
| --- | --- | --- |
| `npx tsc --noEmit` | exit 0, no diagnostics | `logs/tool-070-typecheck.txt` |
| Scoped ESLint | exit 0, 0 errors, 0 emitted warnings with `--no-warn-ignored` | `logs/tool-070-lint.txt` |
| `npm run build` | exit 0, 505/505 static pages | `logs/tool-070-build.log` |

## Browser

16 scenarios and 58 assertions passed with 0 console errors. See `tool-070-browser-verification.md` and `artifacts/tool-070-browser-matrix.json`.

## Negative coverage

The tests reject out-of-range values, excess decimals, malformed numbers, `NaN`, infinities, unknown fields, retired field names, numeric scores, tiers, non-null reference ranges and non-null confidence. The pipeline also rejects a malformed build timestamp and an invalid canonical envelope.
