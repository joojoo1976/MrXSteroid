# Tool 075 — R7 Browser Verification (E3-local)

## Environment

- Built with `next build` (route present in build output) and served by `next start -p 3015`.
- Chrome headless via CDP, viewport 1440×900 and 390×844.
- Script: `artifacts/tool-075-capture.mjs`; raw matrix: `artifacts/tool-075-browser-matrix.json`.

## Result

- Scenarios: **14**
- Checks: **66**
- Passed: **66**
- Failed: **0**
- Console errors: **0**
- Network requests during the recorded session: **54**; requests containing record values: **0**; health/AI provider requests: **0**.

Scenario groups: `en-empty`, `en-partial`, `en-invalid`, `en-normal`, `en-export`, `en-lipids`, `en-severe`, `en-genius`, `en-network`, `en-privacy`, `en-mobile`, `ar-empty`, `ar-stage1`, `ar-mobile`.

## Verified behaviour

- EMPTY: all seven inputs blank, no result, no export action, `dir=ltr`.
- PARTIAL: one BP field leaves state PARTIAL and does not render a result.
- INVALID: 100/110 sets `aria-invalid` on systolic and shows “Systolic must be greater than diastolic”.
- Normal 115/75: category normal, PP 40 mmHg, MAP 88.3 mmHg, six N/A panels, ratios unavailable.
- Lipids 155/85 + 260/35/210 + age 52 + smoker: TC/HDL 7.4, TG/HDL 6, Stage 2 category, age/smoking shown as context only, score still N/A.
- Severe 181/121: severe-range category and symptom-dependent emergency copy; no emergency finding.
- GENIUS: 12 boxes, 5 CORE boxes at positions 2, 3, 7, 9, 12.
- Arabic: `dir=rtl`, Arabic category text, Arabic-Indic input accepted, no overflow at 1440 or 390 px.
- Mobile: no horizontal overflow at 390 px in either locale.
- CSV: 25 rows including header; exact 115/75 values; score, stiffness, lipid and clinical fields N/A.

## Screenshots

| File | View |
| --- | --- |
| `screenshots/tool-075-en-empty.png` | English EMPTY, desktop |
| `screenshots/tool-075-en-invalid.png` | English reversed BP, desktop |
| `screenshots/tool-075-en-normal.png` | English 115/75, desktop |
| `screenshots/tool-075-en-lipids.png` | English full record with ratios, desktop |
| `screenshots/tool-075-en-severe.png` | English severe range, desktop |
| `screenshots/tool-075-en-mobile-severe.png` | English severe, 390 px |
| `screenshots/tool-075-ar-empty.png` | Arabic EMPTY, desktop |
| `screenshots/tool-075-ar-stage1.png` | Arabic 120/80, desktop |
| `screenshots/tool-075-ar-mobile-severe.png` | Arabic severe, 390 px |

## Limits

This is local E3 evidence only. It does not establish production deployment, real-device browser coverage, clinical review, accessibility certification or owner acceptance.
