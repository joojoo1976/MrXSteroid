# Tool 071 — Browser Verification

- Route: `/smarttools/medical-monitoring/tool-071-antioxidant-manager`
- Localized routes: `/en/...` and `/ar/...` return HTTP 200.
- Browser: Chrome/158.0.8127.37, headless via CDP.
- Viewports: 1280×900 desktop and 390×844 mobile.
- Scenarios: **16**
- Assertions: **57**
- Passed: **57**
- Failed: **0**
- Uncaught console errors: **0**
- Observation-bearing API requests: **0**
- Health/AI provider requests: **0**
- External observation-bearing requests: **0**
- Horizontal overflow at 390px (EN and AR): **none**

## Scenario matrix

| # | Scenario | Key assertions | Result |
| ---: | --- | --- | --- |
| 1 | EN EMPTY | title, `dir=ltr`, state EMPTY, no result, export disabled | PASS |
| 2 | EN PARTIAL | state PARTIAL, no observation card, 1/5 progress | PASS |
| 3 | EN INVALID range | state INVALID, range message, `aria-invalid=true` | PASS |
| 4 | EN INVALID precision | two-decimal error, no result | PASS |
| 5 | EN FULL record | five values echoed exactly, export enabled | PASS |
| 6 | EN clinical N/A | score, tier, recommendations, warnings, clinical, reference and confidence | PASS |
| 7 | EN GENIUS | 12 boxes, 5 CORE, fixed 1–12 order | PASS |
| 8 | EN export | CSV downloaded, 17 rows, N/A score | PASS |
| 9 | EN no AI | no explainer button; GENIUS section present | PASS |
| 10 | EN network | no observation payload to API, health provider or external origin | PASS |
| 11 | EN accessibility | 1 numeric input, 4 tri-state groups, help wiring | PASS |
| 12 | AR EMPTY | Arabic title, `dir=rtl`, state EMPTY, Arabic privacy text | PASS |
| 13 | AR FULL | five values, N/A score, Arabic safety text, no scale | PASS |
| 14 | AR layout | no horizontal overflow at 1280px | PASS |
| 15 | EN mobile | FULL at 390px with no horizontal overflow | PASS |
| 16 | AR mobile | FULL at 390px with no horizontal overflow | PASS |

## Network audit

The page shell made 283 requests across the run, including RSC navigation and static assets. The only API calls were global site-shell GETs with no request body:

- `/api/seo/keywords?lang=en`
- `/api/translate`
- `/api/geo`

No request URL or body contained `daily_fruit_veg_servings`, `takes_coq10`, `takes_vitamin_c_e`, `takes_zinc_selenium`, `high_oxidative_lifestyle` or `antioxidant-intake-observation-record-v1`. Four external site-shell GETs were observed: `ipapi.co/json/` for geo and `grainy-gradients.vercel.app/noise.svg` for a texture. Neither carried observation data.

The CSV download is a browser-local Blob; it is not uploaded, synced or persisted by the tool.

## Artifacts

- `artifacts/tool-071-browser-matrix.json` — full 57-check matrix, request log summary and failures.
- `artifacts/tool-071-capture.mjs` — reproducible CDP capture script.
- `artifacts/tool-071-sample-export.csv` — downloaded 17-row sample.
- `screenshots/tool-071-en-empty.png`
- `screenshots/tool-071-en-full.png`
- `screenshots/tool-071-ar-empty.png`
- `screenshots/tool-071-ar-full.png`
- `screenshots/tool-071-en-mobile-full.png`
- `screenshots/tool-071-ar-mobile-full.png`
