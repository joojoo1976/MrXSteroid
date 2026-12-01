# Tool 067 — browser evidence summary

## Run

- Exact source commit: 622f3375259890fc6b0fa49c9ad8fb9ed41ff09d
- Exact production build: 8__ifZf0CoYevHF_CAGP-
- Server: http://127.0.0.1:3103 (next start, local production build)
- Browser: headless Chrome over CDP 127.0.0.1:9223
- Matrix: EN/AR x 1440/390 x EMPTY/PARTIAL/INVALID/FULL/WHAT-IF = 20 phase snapshots + 20 screenshots.
- Failures: 0. Uncaught exceptions: 0.
- JSON: browser-evidence.json. Script: browser-capture.cjs. Log: browser-capture.log.

## Route results

| Route | Status | h1 | lang | dir | boxes | CORE | Canonical |
|---|---:|---|---|---|---:|---:|---|
| EN hierarchical | 200 | Estrogen Balance Calculator | en | ltr | 12 | 5 | https://mrxsteroid.com/smarttools/hormonal-health/tool-067-estrogen-balance-calculator |
| AR hierarchical | 200 | حاسبة التوازن الإستروجيني | ar | rtl | 12 | 5 | same EN canonical (shared metadata observation) |
| Legacy flat | 308 | — | — | — | — | — | Location hierarchical canonical |

## Full-state values

| Locale | T | E2 | T pg/mL | Quotient | Balance | Reference | Confidence |
|---|---:|---:|---:|---:|---|---|---|
| EN | 600 | 30 | 6000 | 200.00 | NOT_AVAILABLE | NOT_AVAILABLE | NOT_ASSESSED |
| AR | ٦٠٠ | ٣٠ | 6000 | 200.00 | NOT_AVAILABLE | NOT_AVAILABLE | NOT_ASSESSED |

Other N/A fields asserted: optimal, estrogen, androgen, warnings, clinical. Export enabled only in FULL. What-if 500/30 -> 166.67.

## State assertions

- EMPTY: both fields blank, no primary, export disabled, 12 boxes.
- PARTIAL: one field, no primary.
- INVALID: localized alert, aria-invalid true, no primary, no overflow.
- FULL: quotient 200.00, 6000 pg/mL, all N/A attrs, 12 boxes, CORE c1..c5, export enabled.
- WHAT-IF: 166.67, arithmetic-only note, no overflow.

Both EN and AR pass at 390 and 1440 with no horizontal overflow. AR is rtl and uses Arabic-Indic input.

## Privacy assertions

- sessionStorage: 0 entries in all 20 snapshots.
- localStorage: 6 generic site-preference keys in all 20 snapshots (theme, advanced_localization_state, mrx_locale, mrx_ui_theme, mrx_currency, mrx_theme). No key or value contains a 067 health token; healthStorageLeak is false in all 20.
- healthStorageLeak: false in all 20.
- healthNetwork: [] — no 067 health tokens, no /api/ai.
- AI panel: absent in all 20.
- No undefined text. No affirmative legacy label. No uncaught page exception.

## Console and environment caveat

The server console logged missing SUPABASE_URL/SUPABASE_ANON_KEY environment variables. This is a known isolated-environment warning. It did not block the build, route, hydration, inputs, results or export. It is preserved in browser-evidence.json consoleErrors, not hidden.

## Screenshots

20 PNGs: tool-067-{en,ar}-{1440,390}-{empty,partial,invalid,full,whatif}.png. They are full-page captures and include the shared site header/footer. The tool itself is the central card and the GENIUS grid.

## Observation outside 067 atomic scope

The AR route's link rel=canonical points at the EN URL. This is a shared metadata behavior across the dynamic route, not a 067-specific computation or UI claim. It is recorded here so the package does not present the AR metadata as fully localized.
