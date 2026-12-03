# Tool 074 — Browser Verification

**Browser:** headless Chrome via CDP, port 9225 (Chromium-only; Safari/Firefox not tested).  
**Route:** `/smarttools/medical-monitoring/tool-074-blood-pressure-tracker` and `/ar/...`.  
**Matrix:** 13 scenarios, 51/51 checks, 0 console errors, 0 health requests.  
**Machine-readable:** `artifacts/tool-074-browser-matrix.json`. **Run log:** `logs/browser-final.log`.

## Scenarios

| Scenario | Viewport | Checks | Result |
| --- | --- | ---: | --- |
| en-empty | 1440×900 | 7 | blanks, no 120/80, no result, export disabled |
| en-partial | 1440×900 | 2 | PARTIAL, no result |
| en-invalid | 1440×900 | 3 | reversed 120/130, localized error, aria-invalid |
| en-normal | 1440×900 | 9 | FULL, normal, MAP 88.3, PP 40, three N/A, export, 1440 overflow |
| en-severe | 1440×900 | 6 | severe-range, ≥1 min recheck, symptom-dependent emergency, source link, no false emergency heading |
| en-genius | 1440×900 | 3 | 12 boxes, 5 CORE, order 1..12 |
| en-export | 1440×900 | 3 | 16-row CSV, exact 181/121, diagnosis N/A |
| en-network | 1440×900 | 2 | no reading payload to API, no health/AI provider |
| en-privacy | 1440×900 | 3 | no history, no AI explainer, no auto-draft/dashboard controls |
| en-mobile | 390×844 | 2 | no 390 overflow, FULL |
| ar-empty | 1440×900 | 4 | Arabic title, dir=rtl, EMPTY, Arabic AHA label |
| ar-severe | 1440×900 | 6 | FULL, Arabic severe category, Arabic recheck guidance, Arabic N/A, 1440 overflow |
| ar-mobile | 390×844 | 2 | no 390 overflow, FULL |

## Evidence assets

- `screenshots/tool-074-en-empty.png`
- `screenshots/tool-074-en-normal.png`
- `screenshots/tool-074-en-severe.png`
- `screenshots/tool-074-en-mobile-full.png`
- `screenshots/tool-074-ar-empty.png`
- `screenshots/tool-074-ar-severe.png`
- `screenshots/tool-074-ar-mobile-full.png`
- `downloads/tool-074-blood-pressure-reading.csv`

The screenshots were recaptured after the catalog description was corrected and after the final production build. The exported CSV was generated locally in the browser from a severe reading of 181/121; it did not leave the machine.
