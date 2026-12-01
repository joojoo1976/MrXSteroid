# Tool 070 — Browser Verification

- Route: `/smarttools/medical-monitoring/tool-070-oxidative-stress-calculator`
- Localized routes: `/en/...` and `/ar/...` return HTTP 200.
- Browser: Chrome/158.0.8127.37, headless via CDP.
- Viewports: 1280×900 desktop and 390×844 mobile.
- Scenarios: **16**
- Assertions: **58**
- Passed: **58**
- Failed: **0**
- Uncaught console errors: **0**
- Observation-bearing API requests: **0**
- Health/AI provider requests: **0**
- External observation-bearing requests: **0**

## Scenario matrix

| # | Scenario | Key assertions | Result |
| ---: | --- | --- | --- |
| 1 | EN EMPTY | title, `dir=ltr`, state EMPTY, no result, export disabled | PASS |
| 2 | EN PARTIAL | state PARTIAL, no observation card, 1/6 progress | PASS |
| 3 | EN INVALID range | state INVALID, range message, `aria-invalid=true` | PASS |
| 4 | EN INVALID precision | two-decimal error, no result | PASS |
| 5 | EN FULL record | six values echoed exactly, export enabled | PASS |
| 6 | EN clinical N/A | score, tier, redox, clinical, recommendations, warnings, range and confidence | PASS |
| 7 | EN GENIUS | 12 boxes, 5 CORE, fixed 1–12 order | PASS |
| 8 | EN export | CSV downloaded, 19 rows, N/A score | PASS |
| 9 | EN no AI | no explainer button; GENIUS section present | PASS |
| 10 | EN network | no observation payload to API, health provider or external origin | PASS |
| 11 | EN accessibility | 4 numeric inputs, 2 tri-state groups, help wiring | PASS |
| 12 | AR EMPTY | Arabic title, `dir=rtl`, state EMPTY, Arabic privacy text | PASS |
| 13 | AR FULL | six values, N/A score, Arabic safety text, no scale | PASS |
| 14 | AR layout | no horizontal overflow at 1280px | PASS |
| 15 | EN mobile | FULL at 390px with no horizontal overflow | PASS |
| 16 | AR mobile | FULL at 390px with no horizontal overflow | PASS |

## Network audit

The page shell made 283 requests across the run, including RSC navigation and static assets. The only API calls were global site-shell GETs with no request body:

- `/api/seo/keywords?lang=en`
- `/api/translate`
- `/api/geo`

No request URL or body contained `sleep_hours_night`, `hard_training_hours_week`, `androgen_dose_mg_week`, `antioxidant_rich_servings_day`, `smoker_or_vaper` or `high_sugar_ultraprocessed_diet`. Two external site-shell GETs were observed: `ipapi.co/json/` for geo and `grainy-gradients.vercel.app/noise.svg` for a texture. Neither carried observation data.

The CSV download is a browser-local Blob; it is not uploaded, synced or persisted by the tool.

## Artifacts

- `artifacts/tool-070-browser-matrix.json` — full 58-check matrix, request log summary and failures.
- `artifacts/tool-070-capture.mjs` — reproducible CDP capture script.
- `artifacts/tool-070-sample-export.csv` — downloaded 19-row sample.
- `screenshots/tool-070-en-empty.png`
- `screenshots/tool-070-en-full.png`
- `screenshots/tool-070-ar-empty.png`
- `screenshots/tool-070-ar-full.png`
- `screenshots/tool-070-en-mobile-full.png`
- `screenshots/tool-070-ar-mobile-full.png`
