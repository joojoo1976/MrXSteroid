# Tool 076 — Browser Evidence

**Date:** 2026-12-03  
**Server:** local production build (`next build` exit 0; `next start -p 3016`)  
**Browser:** DeepAI Code headless Chromium, default desktop UA at 390 and 1440 CSS px  
**Route:** `/smarttools/medical-monitoring/tool-076-blood-viscosity-calculator`  
**Arabic route:** `/ar/smarttools/medical-monitoring/tool-076-blood-viscosity-calculator`

## Captured matrix

| View | State | Width | Direction | Evidence |
|---|---|---|---|---|
| EN empty | EMPTY, 0/12 | 1440 | ltr | 12 fields, 12 GENIUS boxes, CORE-5 `c2,c3,c7,c9,c12`, no overflow, screenshot `browser/tool-076-en-1440-empty.png` |
| EN filled | FULL, 4/12 | 1440 | ltr | entered HCT 44 and protein 7.2 + hydration + androgen; six suppressed panels show NOT AVAILABLE; screenshot `browser/tool-076-en-1440-full.png` |
| EN filled | FULL | 390 | ltr | `innerWidth=390`, `scrollWidth=390`, 12 fields, 12 boxes; screenshot `browser/tool-076-en-390-full.png` |
| AR empty | EMPTY, 0/12 | 390 | rtl | `html dir=rtl lang=ar`, heading `حاسبة لزوجة الدم`, 12 fields, no overflow |
| AR filled | FULL, 1/12 | 390 | rtl | Arabic-Indic `٥٢` normalised and echoed as `52 %`; clinical panel reads `NOT_AVAILABLE` with Arabic reason; screenshot `browser/tool-076-ar-390-full.png` |
| AR filled | FULL, 1/12 | 1440 | rtl | `innerWidth=1440`, `scrollWidth=1440`, no overflow; screenshot `browser/tool-076-ar-1440-full.png` |

## Runtime checks

- Canonical route: HTTP **200**.
- Legacy route: HTTP **308** with `Location` equal to the canonical route.
- Arabic canonical route: HTTP **200**.
- Final page snapshot reported **0 console entries** and **0 network entries**.
- DOM checks confirmed no horizontal scrolling at either 390 or 1440 in EN or AR.
- The visible H1 is the preserved product name **Blood Viscosity Calculator**; the subtitle immediately states that the record does not calculate viscosity or assess risk.
- No History or Rating panel is rendered.

Screenshot hashes are listed in `SHA256SUMS.txt`.
