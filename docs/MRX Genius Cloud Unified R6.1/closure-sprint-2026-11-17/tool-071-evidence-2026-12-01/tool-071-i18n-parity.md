# Tool 071 — i18n Parity

- Dictionary: `i18n/tool-071-antioxidant-manager.json`
- EN keys: **116**
- AR keys: **116**
- Missing in AR: **0**
- Missing in EN: **0**
- Empty EN values: **0**
- Empty AR values: **0**
- Arabic title: `مدير مضادات الأكسدة`
- Arabic direction: `rtl`

## Covered surfaces

| Surface | Evidence |
| --- | --- |
| Title, subtitle and privacy badge | UI test; browser matrix |
| EMPTY/PARTIAL/INVALID/FULL/DEGRADED titles and bodies | component tests |
| Five input labels, helps, placeholders and ranges | component tests |
| Units and tri-state answers | component tests |
| Observation cards and record note | component tests |
| Clinical/N/A labels, reference, confidence and quality | component tests |
| Six reasons | component tests |
| Six safety bullets and five limits | browser DOM |
| Export, errors and 12 GENIUS boxes | component tests; browser DOM |

The parity test asserts identical key sets, no empty values, all numeric placeholder/range keys and the canonical `NOT_AVAILABLE` marker. Arabic and English screenshots are in `screenshots/`.

Machine-readable evidence: `artifacts/tool-071-i18n-parity.json`.
