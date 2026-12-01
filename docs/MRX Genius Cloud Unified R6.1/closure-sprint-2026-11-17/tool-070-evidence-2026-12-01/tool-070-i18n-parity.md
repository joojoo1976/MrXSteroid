# Tool 070 — i18n Parity

- Dictionary: `i18n/tool-070-oxidative-stress-calculator.json`
- EN keys: **134**
- AR keys: **134**
- Missing in AR: **0**
- Missing in EN: **0**
- Empty EN values: **0**
- Empty AR values: **0**
- Arabic title: `حاسبة الإجهاد التأكسدي`
- Arabic direction: `rtl`

## Covered surfaces

| Surface | Keys | Evidence |
| --- | --- | --- |
| Title, subtitle and privacy badge | 3 | UI test; browser matrix |
| EMPTY/PARTIAL/INVALID/FULL/DEGRADED titles and bodies | 10 | component tests |
| Six input labels, helps, placeholders and ranges | 24 | component tests |
| Units and tri-state answers | 7 | component tests |
| Result cards and record note | 6 | component tests |
| Eight clinical/N/A labels | 8 | component tests |
| Seven reasons | 7 | component tests |
| Six safety bullets and five limits | 11 | browser DOM |
| Export, errors and 12 GENIUS boxes | 58 | component tests; browser DOM |

The parity test asserts identical key sets, no empty values, all numeric placeholder/range keys and the canonical `NOT_AVAILABLE` marker. Arabic and English screenshots are in `screenshots/`.

Machine-readable evidence: `artifacts/tool-070-i18n-parity.json`.
