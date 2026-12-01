# Tool 071 — Test Matrix

## Focused verification

| Suite | Files | Tests | Result | Log |
| --- | ---: | ---: | --- | --- |
| 071 schema | 1 | 10 | PASS | `logs/tool-071-test-output.txt` |
| 071 engine | 1 | 6 | PASS | `logs/tool-071-test-output.txt` |
| 071 contract | 1 | 13 | PASS | `logs/tool-071-test-output.txt` |
| 071 pipeline | 1 | 8 | PASS | `logs/tool-071-test-output.txt` |
| 071 i18n | 1 | 5 | PASS | `logs/tool-071-test-output.txt` |
| 071 UI | 1 | 8 | PASS | `logs/tool-071-test-output.txt` |
| 066–075 adapters | 1 | 5 | PASS | `logs/tool-071-test-output.txt` |
| AI suppression | 1 | 13 | PASS | `logs/tool-071-test-output.txt` |
| Header preferences | 1 | 18 | PASS | `logs/tool-071-test-output.txt` |
| Manifest exemption | 1 | 7 | PASS | `logs/tool-071-test-output.txt` |
| **Total** | **10** | **93** | **PASS** | `TEST_EXIT=0` |

The 071-specific files contain **50** tests (schema 10, engine 6, contract 13, pipeline 8, i18n 5, UI 8). The four shared files add **43** tests that cover the batch envelope, the no-AI boundary, header preferences and the manifest exemption.

## Regression 056–071

| Metric | Value |
| --- | ---: |
| Test files | 112 |
| Tests | 895 |
| Passed | 895 |
| Failed | 0 |
| Exit code | 0 |
| Duration | 54.71 s |

The suite covers 056–071 engines, schemas, contracts, pipelines, UI, adapters, i18n, manifest, AI suppression and P-03 gates. The 112-file list is preserved in `artifacts/tool-071-regression-files.txt`. Broad legacy 012–014 tests are known failing on this baseline and are outside this affected regression.

## Static checks

| Check | Result | Log |
| --- | --- | --- |
| `npx tsc --noEmit` | exit 0, no diagnostics | `logs/tool-071-typecheck.txt` |
| Scoped ESLint | exit 0, 0 errors, 0 emitted warnings with `--no-warn-ignored` | `logs/tool-071-lint.txt` |
| `npm run build` | exit 0, 505/505 static pages | `logs/tool-071-build.log` |

## Browser

16 scenarios and 57 assertions passed with 0 console errors, 0 sensitive network payloads and 0 health-provider requests. See `tool-071-browser-verification.md` and `artifacts/tool-071-browser-matrix.json`.

## Negative coverage

The tests reject out-of-range values, excess decimals, malformed numbers, `NaN`, infinities, unknown fields, retired field names, numeric scores, tiers, recommendations, warnings and non-null reference ranges or confidence. The pipeline also rejects a malformed build timestamp and an invalid canonical envelope.
