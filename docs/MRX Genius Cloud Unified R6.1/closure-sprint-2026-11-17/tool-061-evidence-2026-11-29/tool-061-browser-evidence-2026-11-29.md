# Tool 061 — EN/AR browser evidence

- **Method:** local headless Chrome over CDP (`127.0.0.1:9223`), production server `localhost:3102`.
- **Evidence level:** **E3-local**. This is not E4 deployed-origin evidence, and it is not a release approval.
- **Isolation:** each run clears cookies and origin storage, then sets `mrx_locale=en` or `ar` before navigation so the site shell does not auto-switch the language.
- **Canonical routes:** `/smarttools/medical-monitoring/tool-061-hair-loss-tracker` and `/ar/smarttools/medical-monitoring/tool-061-hair-loss-tracker`.
- **Legacy route:** `/smarttools/tool-061-hair-loss-tracker` returns 308 to the canonical route and is not counted as a second surface.

## Runs

| Locale | Phase | Viewport | State | Boxes | Primary | Overflow | AI panel | Health storage leak |
|---|---|---:|---|---:|---|---|---|---|
| EN | empty | 1280 | EMPTY | 12 | — | false | false | false |
| EN | full 30/40/50 | 1280 | FULL | 12 | 40.0 | false | false | false |
| EN | what-if | 1280 | FULL | 12 | 40.0 | false | false | false |
| EN | reload | 1280 | EMPTY | 12 | — | false | false | false |
| EN | empty | 393 | EMPTY | 12 | — | false | — | — |
| AR | empty | 1280 | EMPTY | 12 | — | false | false | false |
| AR | full 30/40/50 | 1280 | FULL | 12 | 40.0 | false | false | false |
| AR | what-if | 1280 | FULL | 12 | 40.0 | false | false | false |
| AR | reload | 1280 | EMPTY | 12 | — | false | false | false |
| AR | empty | 393 | EMPTY | 12 | — | false | — | — |

## Full-state assertions (both locales)

`titleOk`, `stateOk`, `stateTitleOk`, `primaryOk`, `entriesOk`, `rangeOk`, `changeOk`, `directionOk`, `trendOk`, `historyOk`, `boxesOk`, `coresOk`, `noClinicalClaim`, `noDose`, `noNetworkDuringFill`, `noAiPanelAfterFill`, `noHealthStorage`, `noOverflow` and `exportEnabled` are all true.

Full EN/AR renders: average **40.0**, entries **3**, range **30–50**, change **+20.0**, direction **increased**, trend **NOT_AVAILABLE**, stage **NOT_AVAILABLE**, history **NOT_AVAILABLE**, 12 boxes and 5 CORE marks. The stage select shows “Not sure / prefer not to say” and the result says “Not reported”.

## What-if and export

The what-if replaces the latest count only through the same engine. The export button is enabled only in FULL state and writes a local CSV from the canonical result; no upload request is made.

## Console and network

The browser console had **0 errors** in all runs. No 061 health payload, POST or AI request was observed. The global shell made the following requests on load (also in every run):

- `/api/seo/keywords?lang=en|ar`
- `/api/translate` (EN run)
- `/api/geo`
- `https://ipapi.co/json/`
- `https://grainy-gradients.vercel.app/noise.svg`

These requests contain no 061 input/result and made no request during fill/what-if/export. They are recorded as the `I-02` platform gap; they are not presented as a clean “zero network” result.

## Screenshots

`tool-061-en-1280-empty.png`, `tool-061-en-1280-full.png`, `tool-061-en-1280-whatif.png`, `tool-061-en-393-empty.png`, `tool-061-ar-1280-empty.png`, `tool-061-ar-1280-full.png`, `tool-061-ar-1280-whatif.png`, `tool-061-ar-393-empty.png`.

## Route probe

`route-probe.json`: EN 200, AR 200, legacy 308; one `<main>`, 12 boxes, 2 fields, no stale DHT-linked text; EN title and AR title/RTL correct.

## Limitation

K-01/K-02 require E4. This cycle achieved E3-local only. Deployed-origin verification remains an owner gate and is not counted as PASS.
