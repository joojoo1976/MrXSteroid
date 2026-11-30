# Tool 063 — browser evidence (2026-11-29)

Production server: http://localhost:3102
Headless Chrome: CDP 127.0.0.1:9223
Build: qtrdi23GQiTUKos493euD

| Metric | Result |
|---|---:|
| Snapshots | 14 |
| Screenshots | 14 |
| Console errors | 0 |
| Page/network failures | 0 |
| Health API requests | 0 |
| Health external requests | 0 |
| Failures in checks | 0 |
| Result | ok: true |

## Scenarios per locale

1. 1440 empty
2. 1440 partial (self-reported label only)
3. 1440 invalid (fractional weeks)
4. 1440 full (12 weeks)
5. 1440 what-if (24 weeks → 5.5 months / 3 blocks)
6. 390 full
7. 390 empty

Both EN (LTR) and AR (RTL) were captured. Arabic digits were used for the AR full case.

## Assertions

- EMPTY has blank weeks, not_set label, no primary value, export disabled.
- PARTIAL keeps the result empty.
- INVALID shows the localized error, aria-invalid=true, no primary value.
- FULL shows 2.8 months, 1 completed block, 4 weeks into block.
- Clinical assessment is NOT_AVAILABLE; reference range and confidence are not assessed.
- Cross links are 062 (medical-monitoring) and 064 (reproductive-wellbeing).
- 12 GENIUS boxes and CORE-5 [2,3,7,9,12].
- No undefined text, no legacy 40/70/90/95 percent claim, no recovery months.
- No horizontal overflow at 390.
- No localStorage/sessionStorage health leak and no health network request.

Raw data: browser-evidence.json.
Capture log: browser-capture.log.

## Screenshot inventory

tool-063-en-1440-empty.png, -partial.png, -invalid.png, -full.png, -whatif.png
tool-063-en-390-empty.png, -full.png
tool-063-ar-1440-empty.png, -partial.png, -invalid.png, -full.png, -whatif.png
tool-063-ar-390-empty.png, -full.png
