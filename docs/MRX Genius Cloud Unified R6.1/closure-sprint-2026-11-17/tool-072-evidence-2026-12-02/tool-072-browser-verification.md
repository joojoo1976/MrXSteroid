# Tool 072 — Browser Verification

| Field | Value |
|---|---|
| Browser | Google Chrome headless via CDP |
| Base URL | `http://127.0.0.1:3108` |
| Route | `/smarttools/medical-monitoring/tool-072-systemic-inflammation-calculator` |
| Viewports | 1280×900 desktop; 390×844 mobile |
| Scenarios | 16 |
| Checks | **59 / 59 PASS** |
| Console exceptions | 0 |
| Tool 072 health-value requests | 0 |
| Health/AI provider requests | 0 |
| External requests | 2 site-shell resources (`noise.svg`, `ipapi.co`); no entered value in either |

## Scenarios

- `en-empty`
- `en-partial`
- `en-invalid-range`
- `en-invalid-decimals`
- `en-full`
- `en-clinical-na`
- `en-genius`
- `en-export`
- `en-no-ai`
- `en-network`
- `en-a11y`
- `ar-empty`
- `ar-full`
- `ar-layout`
- `en-mobile`
- `ar-mobile`

## What was verified

- EMPTY has no result, no defaults and no hs-CRP default.
- PARTIAL appears after one entry and renders no record.
- INVALID appears for out-of-range and over-precise entries without clamping.
- FULL echoes `85 cm`, `7.5 hours`, `no`, `no`; blank hs-CRP is `NOT_PROVIDED`.
- Score, risk band, CRP context, recommendations, warnings and clinical assessment are `NOT_AVAILABLE`.
- Reference range is `NOT_AVAILABLE`; confidence is `NOT_ASSESSED`.
- Exactly 12 GENIUS boxes exist in order 1..12; exactly 5 CORE boxes exist.
- CSV downloads with 18 entries and contains `inflammation_risk_score,NOT_AVAILABLE`.
- No AI explainer is rendered.
- Three numeric inputs and two tri-state fieldsets are labelled.
- Arabic title, RTL direction and Arabic `غير متاح` render correctly.
- No horizontal overflow at 390px in either locale.
- No request contains an entered field, the record ID or a health/AI provider call.

## Artifacts

- `artifacts/tool-072-browser-matrix.json` — all 59 checks and network log.
- `logs/tool-072-browser-run.txt` — command output.
- `screenshots/tool-072-{en,ar}-{empty,full}.png` — desktop states.
- `screenshots/tool-072-{en,ar}-mobile-full.png` — mobile full states.
- `downloads/tool-072-systemic-inflammation-observations.csv` — exported record.

## Scope

This is **local browser evidence**, not production/preview E4 and not E5 independent audit. The 2 external site-shell requests are recorded; neither carries a health value.
