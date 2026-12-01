# Tool 069 — Browser Verification

- Browser: headless Chrome 158.0.8127.37
- CDP: 9223
- Server: `next start -p 3104`
- Scenarios: **20**
- Failures: **0**
- Uncaught page exceptions: **0**
- Requests carrying 069 health values: **0**
- Tool-specific API requests: **0**
- Screenshots: **20** in `screenshots/`
- Matrix: `artifacts/tool-069-browser-matrix.json`
- Capture log: `logs/tool-069-browser-capture.txt`

## Matrix

| Scenario | State | Title | Dir | Boxes/Core | Health API | Exceptions/Console |
| --- | --- | --- | --- | --- | ---: | --- |
| `en-desktop-empty` | EMPTY | Detoxification Optimizer | ltr | 12/5 | 0 | 0/5 |
| `en-desktop-partial` | PARTIAL | Detoxification Optimizer | ltr | 12/5 | 0 | 0/5 |
| `en-desktop-invalid` | INVALID | Detoxification Optimizer | ltr | 12/5 | 0 | 0/5 |
| `en-desktop-full` | FULL | Detoxification Optimizer | ltr | 12/5 | 0 | 0/5 |
| `ar-desktop-empty` | EMPTY | محسّن إزالة السموم | rtl | 12/5 | 0 | 0/4 |
| `ar-desktop-partial` | PARTIAL | محسّن إزالة السموم | rtl | 12/5 | 0 | 0/4 |
| `ar-desktop-invalid` | INVALID | محسّن إزالة السموم | rtl | 12/5 | 0 | 0/4 |
| `ar-desktop-full` | FULL | محسّن إزالة السموم | rtl | 12/5 | 0 | 0/4 |
| `en-mobile-empty` | EMPTY | Detoxification Optimizer | ltr | 12/5 | 0 | 0/5 |
| `en-mobile-partial` | PARTIAL | Detoxification Optimizer | ltr | 12/5 | 0 | 0/5 |
| `en-mobile-invalid` | INVALID | Detoxification Optimizer | ltr | 12/5 | 0 | 0/5 |
| `en-mobile-full` | FULL | Detoxification Optimizer | ltr | 12/5 | 0 | 0/5 |
| `ar-mobile-empty` | EMPTY | محسّن إزالة السموم | rtl | 12/5 | 0 | 0/4 |
| `ar-mobile-partial` | PARTIAL | محسّن إزالة السموم | rtl | 12/5 | 0 | 0/4 |
| `ar-mobile-invalid` | INVALID | محسّن إزالة السموم | rtl | 12/5 | 0 | 0/4 |
| `ar-mobile-full` | FULL | محسّن إزالة السموم | rtl | 12/5 | 0 | 0/4 |
| `en-full-wide` | FULL | Detoxification Optimizer | ltr | 12/5 | 0 | 0/5 |
| `ar-full-wide` | FULL | محسّن إزالة السموم | rtl | 12/5 | 0 | 0/4 |
| `en-flat-route` | EMPTY | Detoxification Optimizer | ltr | 12/5 | 0 | 0/5 |
| `ar-flat-route` | EMPTY | محسّن إزالة السموم | rtl | 12/5 | 0 | 0/4 |

## Coverage

- EN and AR at 1440×1000 desktop.
- EN and AR at 390×844 mobile.
- EMPTY, PARTIAL (one boolean answered), INVALID (water=`abc`), FULL (all six observations).
- 1920×1200 full views for EN and AR.
- Flat route redirect checks for EN and AR.

## Assertions

- Every state badge matched the expected state.
- Every FULL view echoed `3.5 L`, `35 g`, `6 servings/week`, `0 drinks/week`, `NAC yes`, `oral compounds no`.
- All six clinical outputs were `NOT_AVAILABLE`; `reference_range` was `NOT_AVAILABLE`; `confidence` was `NOT_ASSESSED`; data quality was `NOT_ASSESSED`.
- Every page had exactly 12 GENIUS boxes and 5 CORE-5 markers.
- EN title `Detoxification Optimizer` with `dir=ltr`; AR title `محسّن إزالة السموم` with `dir=rtl`.
- No page exception, no unhandled rejection and no React error boundary.
- No `localStorage`/`sessionStorage` write and no persistence request.

## Shell-level console entries

Each scenario logged 4–5 entries from the surrounding application shell, not from Tool 069:

- Missing local Supabase env configuration.
- SEO keyword endpoint returning 402/503.
- Translation endpoint returning 503 (EN only).
- `ipapi.co` blocked by CORS.
- Missing external gradient asset.

These entries are identical across tools and are environment-level. They do not carry 069 observations and do not affect the tool's state or output. The matrix records the exact texts.

## Routing note

The flat URL redirects to the hierarchical URL. The AR flat URL lands on the EN hierarchical path because of the existing shell redirect; the Arabic cookie keeps the page in AR (`dir=rtl`, Arabic title) and the tool content is unchanged. This is a pre-existing shell behavior, recorded rather than hidden.

## Health-data boundary

The only `/api` requests observed were shell endpoints (`/api/seo/keywords`, `/api/translate`, `/api/geo`). No request contained the six observations, the record id or any clinical output. The external requests were `ipapi.co/json` (geo) and the gradient asset. `healthApiRequests = 0` in all 20 scenarios.
