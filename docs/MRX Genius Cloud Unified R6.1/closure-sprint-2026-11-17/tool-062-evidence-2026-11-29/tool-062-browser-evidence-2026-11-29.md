# Tool 062 — Browser Evidence (2026-11-29)

**Environment:** local production build, `next start -p 3102`, headless Chrome via CDP at `127.0.0.1:9223`.
**Build ID:** `_zqtLOCHU9enzHuhEEhms`
**Scope:** EN and AR at 1440 and 390; EMPTY, PARTIAL, INVALID, FULL, what-if and reload.
**Result:** **30 JSON entries** (16 page snapshots + 14 screenshots), **zero console errors**, every recorded positive health/privacy/state assertion passed. This is **E3-local**, not E4.

## 1. Coverage

| Locale | 1440 | 390 | Snapshots |
|---|---|---|---:|
| EN | empty, partial, invalid, full, what-if, reload | empty, full | 8 |
| AR | empty, partial, invalid, full, what-if, reload | empty, full | 8 |

The 16 snapshots are supplemented by 14 full-page screenshots. The desktop viewport measured **1425 CSS px** because of the scrollbar; mobile measured exactly **390 px**.

## 2. State and rendering checks

| Check | Result | Evidence |
|---|---|---|
| `stateOk` across EMPTY/PARTIAL/INVALID/FULL | 14/14 | `browser-evidence.json` |
| `titleOk` | 2/2 | EN/AR title |
| `fieldsOk` = 2 | 2/2 | only current + previous |
| `boxesOk` = 12, unique | 16/16 | all snapshots |
| `coresOk` = c1…c5 | 4/4 | FULL snapshots |
| `blanksOk` = both blank | 6/6 | EMPTY and reload |
| `noPrimary` before FULL | 8/8 | EMPTY/PARTIAL/INVALID |
| `ariaOk` + `errorOk` | 2/2 + 2/2 | INVALID EN/AR |
| `primaryOk` and `geniusPrimaryOk` | 4/4 + 2/2 | FULL |
| `currentOk`, `previousOk`, `percentOk`, `directionOk` | 2/2 each | FULL |
| `clinicalOk`, `riskOk`, `screeningOk`, `velocityOk`, `referenceOk` | 2/2 each | literal N/A panels |
| `confidenceOk`, `comparabilityOk` | 2/2 each | NOT_ASSESSED |
| `historyOk`, `feedbackOk` | 2/2 each | W18 NOT_AVAILABLE |
| `noOldLabels`, `noClinicalClaim`, `noDose` | 4/4, 2/2, 2/2 | retired model absent |
| `noUndefinedText` | 16/16 | no visible `undefined` anywhere |
| `crossHrefsOk` | 16/16 | two canonical cross-tool hrefs |
| `exportDisabled` before result / `exportEnabled` after | 10/16 / 4/4 | export gate |
| `scenarioOk` | 2/2 | 4.4 scenario |
| `noOverflow` | 6/6 full-page, `overflow:false` 16/16 | no horizontal scroll |
| `widthOk` | 4/4 | 390 layout |
| `consoleErrors` | `[]` | no exception/hydration error |

Representative arithmetic: current **3.4 ng/mL**, previous **2.8 ng/mL** → difference **+0.600 ng/mL**, percentage **+21.4%**, direction “higher than the previous entered value”. Arabic entered **٣٫٤** and **٢٫٨** and produced the same numeric result with Arabic direction copy. The what-if box changed only the arithmetic: **+0.600 → +1.600 ng/mL**, with “no clinical meaning is added”.

The final capture was made after two corrections. First, a bidi fix: numeric primary and table values are wrapped with `dir="ltr"` only when the value is numeric; non-numeric N/A text uses `dir="auto"`. The earlier Arabic 390 screenshot showed visual reordering of `+0.600` and `3.4 ng/mL`; the final `tool-062-ar-390-full.png` shows them left-to-right and readable.

Second, a visual review of the English full screenshot found **“undefined”** in GENIUS box 8. Four cross-tool label/reason keys were absent from i18n, and the 063 href used `medical-monitoring` instead of `hormonal-health`. The keys were added (143/locale), the category corrected, a contract test added, and browser assertions `noUndefinedText`/`crossHrefsOk` added. All 30 entries and all 14 screenshots were regenerated after that fix; the final JSON has `noUndefinedText:true` and `crossHrefsOk:true` in 16/16 snapshots, with hrefs:

```text
/smarttools/medical-monitoring/tool-061-hair-loss-tracker
/smarttools/hormonal-health/tool-063-testicular-suppression-calculator
```

Before an alternative is entered, box 5 correctly shows `NOT_AVAILABLE`; after entering `4.4` it shows **+1.600 ng/mL**. This is arithmetic only, not a prediction.

## 3. Privacy and network

| Check | Result |
|---|---|
| Health-value API request | none; `noHealthApi*` all true |
| Health-value external request | none; `noHealthExternal*` all true |
| Health localStorage/sessionStorage leak | `healthStorageLeak:false` in 16/16 |
| AI panel | `aiPanelPresent:false` in 16/16 |
| Reload | fields blank, state EMPTY, no result |
| Network during PARTIAL/INVALID/FULL/what-if fill | no 062 request |

The global Smart Tools shell does make non-health requests on load. They are recorded in the EMPTY snapshot and carry no PSA value:

| Request | EN | AR | Payload |
|---|---|---|---|
| `/api/seo/keywords?lang=…` | yes | yes | language only |
| `/api/translate` | yes | no | page translation |
| `/api/geo` | yes | yes | geo lookup |
| `https://grainy-gradients.vercel.app/noise.svg` | yes | yes | static texture |
| `https://ipapi.co/json/` | yes | yes | geo lookup |

This evidence therefore does **not** claim “zero site network”. It claims **no 062 health value is sent anywhere**.

Storage after reload grew in earlier runs because of global theme/currency keys; the final assertion checks for **health keys/values**, not total storage size. No PSA value or 062 session was found.

## 4. Screenshots

| File | View |
|---|---|
| `tool-062-en-1440-empty.png` | EN empty |
| `tool-062-en-1440-partial.png` | EN partial |
| `tool-062-en-1440-invalid.png` | EN invalid |
| `tool-062-en-1440-full.png` | EN full |
| `tool-062-en-1440-whatif.png` | EN what-if |
| `tool-062-en-390-empty.png` | EN mobile empty |
| `tool-062-en-390-full.png` | EN mobile full |
| `tool-062-ar-1440-empty.png` | AR empty |
| `tool-062-ar-1440-partial.png` | AR partial |
| `tool-062-ar-1440-invalid.png` | AR invalid |
| `tool-062-ar-1440-full.png` | AR full |
| `tool-062-ar-1440-whatif.png` | AR what-if |
| `tool-062-ar-390-empty.png` | AR mobile empty |
| `tool-062-ar-390-full.png` | AR mobile full; final bidi check |

## 5. Limitations

- Local headless Chrome, local production server: **E3-local**, not deployed E4.
- `DEGRADED` cannot be triggered naturally in production without mutating the bundle or forcing a guard failure; it is covered by `components/tools/tool-062-prostate-health-manager.degraded.test.tsx` and is **not** claimed as browser-observed.
- No axe/automated accessibility audit was run; checks are manual DOM/ARIA assertions.
- The global shell requests are outside the tool’s control and are listed explicitly rather than hidden.
- Screenshots are full-page; some are very tall at 390 px because all 12 boxes and the site footer are included.
