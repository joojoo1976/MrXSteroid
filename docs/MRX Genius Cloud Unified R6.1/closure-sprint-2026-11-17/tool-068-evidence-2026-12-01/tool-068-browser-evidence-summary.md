# Tool 068 — browser evidence summary

## Matrix

- Base URL: http://127.0.0.1:3104
- Source commit: d04a0de593f9c75a66fa4ffb3632a48321406f77
- BUILD_ID: WZXfgROOD5k_r0OyM7wGy
- Locales: EN and AR.
- Viewports: 1440 desktop and 390 mobile (2x DPR).
- Phases: empty, partial, invalid, full, no-lump.
- Screenshots: 20.
- Failures: 0.
- Page exceptions: 0.
- Health network requests: 0.

| File | Pixels | Locale | Device | Phase |
|---|---:|---|---|---|
| tool-068-en-1440-empty.png | 1440x3765 | en | 1440 | empty |
| tool-068-en-1440-partial.png | 1440x3765 | en | 1440 | partial |
| tool-068-en-1440-invalid.png | 1440x3782 | en | 1440 | invalid |
| tool-068-en-1440-full.png | 1440x3945 | en | 1440 | full |
| tool-068-en-1440-nolump.png | 1440x3945 | en | 1440 | nolump |
| tool-068-en-390-empty.png | 390x7365 | en | 390 | empty |
| tool-068-en-390-partial.png | 390x7380 | en | 390 | partial |
| tool-068-en-390-invalid.png | 390x7383 | en | 390 | invalid |
| tool-068-en-390-full.png | 390x7810 | en | 390 | full |
| tool-068-en-390-nolump.png | 390x7810 | en | 390 | nolump |
| tool-068-ar-1440-empty.png | 1440x3688 | ar | 1440 | empty |
| tool-068-ar-1440-partial.png | 1440x3688 | ar | 1440 | partial |
| tool-068-ar-1440-invalid.png | 1440x3705 | ar | 1440 | invalid |
| tool-068-ar-1440-full.png | 1440x3868 | ar | 1440 | full |
| tool-068-ar-1440-nolump.png | 1440x3868 | ar | 1440 | nolump |
| tool-068-ar-390-empty.png | 390x7134 | ar | 390 | empty |
| tool-068-ar-390-partial.png | 390x7134 | ar | 390 | partial |
| tool-068-ar-390-invalid.png | 390x7151 | ar | 390 | invalid |
| tool-068-ar-390-full.png | 390x7578 | ar | 390 | full |
| tool-068-ar-390-nolump.png | 390x7578 | ar | 390 | nolump |

## State assertions

| Phase | Expected | Observed |
|---|---|---|
| empty | EMPTY, no result, export disabled | PASS on all four locale/device runs |
| partial | PARTIAL after tenderness only, no result | PASS |
| invalid | INVALID for 2.5-week duration, localized alert, aria-invalid=true | PASS |
| full | FULL with seven observations and five N/A panels | PASS |
| no-lump | FULL with lump=no, size=NOT_PROVIDED | PASS |

## Full-record snapshot (EN 1440)

- title: Gynecomastia Tracker
- state: FULL
- lump: yes
- size: 2.5
- duration: 12
- tenderness: yes
- visible: yes
- galactorrhea: no
- prolactin: no
- tissue stage: NOT_AVAILABLE
- fibrosis: NOT_AVAILABLE
- clinical assessment: NOT_AVAILABLE
- escalation: NOT_AVAILABLE
- warnings: NOT_AVAILABLE
- reference range: NOT_AVAILABLE
- confidence: NOT_ASSESSED
- export disabled: false
- cross links: 067 and 069
- forbidden hits: none
- undefined text: false
- AI panel: false
- overflow: false
- boxes: 12; cores c1..c5

The same FULL assertions pass for AR 1440, EN 390 and AR 390.

## Storage observation

After FULL, localStorage has exactly six generic site-shell keys:

theme, advanced_localization_state, mrx_locale, mrx_ui_theme, mrx_currency, mrx_theme.

sessionStorage is empty. No key or value contains tool-068, gynecomastia, tenderness, lump_size, duration_weeks, galactorrhea or prolactin. healthStorageLeak=false for every phase.

## Console

Four console error events were the same existing Next.js environment-configuration warning from the local server. There were no page exceptions and no tool runtime errors.

## What is not shown

- DEGRADED is covered by a forced-pipeline-failure unit test, not by a browser screenshot. The real pipeline requires an internal validation failure to reach that state.
- Box 5 is intentionally unavailable. There is no what-if screenshot because no clinical what-if is approved.
- The AR flat legacy URL follows the shared legacy prefix and lands on the EN hierarchical route. The supported AR route is the AR hierarchical URL.

## Visual checks

EN and AR full pages were inspected at desktop and mobile widths. The Arabic page is RTL, the observation labels and units are translated, and both pages show the N/A clinical section rather than a stage.

E3-local evidence only. No E4/E5 claim.
