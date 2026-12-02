# Tool 073 — Browser Verification

Environment: Chrome 158 headless via CDP, production `next start` on `127.0.0.1:3473`.  
Viewports: 1280×900 desktop, 390×844 mobile.  
Script: `artifacts/tool-073-capture.mjs`  
Result: **16 scenarios / 59 checks / 59 passed / 0 failed / 0 console errors**.

| Scenario | Checks | Result |
| --- | ---: | --- |
| en-empty | 6 | PASS |
| en-partial | 3 | PASS |
| en-invalid-range | 3 | PASS |
| en-invalid-decimals | 2 | PASS |
| en-full | 7 | PASS |
| en-clinical-na | 10 | PASS |
| en-genius | 3 | PASS |
| en-export | 3 | PASS |
| en-no-ai | 2 | PASS |
| en-network | 3 | PASS |
| en-a11y | 3 | PASS |
| ar-empty | 4 | PASS |
| ar-full | 5 | PASS |
| ar-layout | 1 | PASS |
| en-mobile | 2 | PASS |
| ar-mobile | 2 | PASS |

## Assertions covered

- `EMPTY` starts with blank entries, no result and disabled export; `PARTIAL`, `INVALID`, `FULL` are reached only through real entries.
- Range and precision errors are localized and `aria-invalid` is set.
- Every entered value is echoed; omitted vitamin D is `NOT_PROVIDED`.
- Score, band, vitamin D context, priorities, warnings and clinical assessment are `NOT_AVAILABLE`; confidence is `NOT_ASSESSED`.
- 12 GENIUS boxes in order, 5 CORE boxes.
- CSV export writes 18 rows and includes `immune_resilience_score,NOT_AVAILABLE`. The CSV payload was captured from the page Blob because headless Chrome did not persist the file; the downloadable artifact is `downloads/tool-073-immune-observations.csv`.
- Arabic title, RTL direction, Arabic privacy badge and no score scale.
- No AI explainer; no health payload, API request or sensitive external request.
- No horizontal overflow on either mobile viewport.

## Network

`healthRequests: 0`, `sensitiveRequests: 0`, `externalSensitive: 0`. Two site-chrome requests were recorded (`noise.svg`, `ipapi.co/json/`); neither contains a Tool 073 field or record.

## Screenshots

- `screenshots/tool-073-en-empty.png`
- `screenshots/tool-073-en-full.png`
- `screenshots/tool-073-ar-empty.png`
- `screenshots/tool-073-ar-full.png`
- `screenshots/tool-073-en-mobile-full.png`
- `screenshots/tool-073-ar-mobile-full.png`
