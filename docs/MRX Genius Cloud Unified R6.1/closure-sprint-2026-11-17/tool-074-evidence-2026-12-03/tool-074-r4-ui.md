# Tool 074 — R4 UI and State Evidence

**File:** `components/tools/tool-074-blood-pressure-tracker.tsx`  
**Tests:** `components/tools/tool-074-blood-pressure-tracker.dom.test.tsx` — 8/8 PASS; browser matrix — 51/51 checks across 13 scenarios.

## State contract

| State | Trigger | Rendered behaviour | Evidence |
| --- | --- | --- | --- |
| EMPTY | both fields blank | no result, no category, export absent/disabled, no fabricated 120/80 | DOM + `en-empty` |
| PARTIAL | exactly one valid field | no result; no invented missing value | DOM + `en-partial` |
| INVALID | malformed, reversed or out-of-range | localized field error, `aria-invalid`, no result | DOM + `en-invalid` |
| FULL | both valid | category, MAP, PP, N/A panels, export, severe guidance when applicable | DOM + `en-normal`/`en-severe` |
| DEGRADED | descriptive mapping | preserved honestly; not hidden or converted to a normal result | contract test |

## Visible safety content

- “Not a diagnosis” and “one reading is not enough” statements.
- Three explicit `NOT_AVAILABLE` panels: diagnosis, clinical assessment, emergency determination, each with a reason.
- Confidence `NOT_ASSESSED`, reference range `NOT_AVAILABLE`, data quality `NOT_ASSESSED`.
- Severe guidance: repeat after **at least one minute**; contact a clinician if it remains high; call local emergency services **if serious symptoms are present**.
- Explicit statement that the tool does not assess symptoms or determine an emergency.
- MAP and PP notes: arithmetic only; not a treatment target, perfusion measure, stiffness diagnosis or CVD diagnosis.
- AHA source link.

## Removed legacy surfaces

- No auto-draft, load/save draft or clear-draft.
- No “Save to Bio-Dashboard”, database or snapshot write.
- No AI context, explainer or transfer.
- No history, rating, trend, average, what-if or projection.
- No 120/80 default and no empty→zero.
- No free-text warning dump or false “emergency” heading.
- No generic duplicate GENIUS/AI shell; the custom surface is the only one rendered.

## Interaction and accessibility

- Labels are tied to both number inputs; invalid fields set `aria-invalid` and an `role="alert"` message.
- The tool section carries its own `dir`; EN is LTR, AR is RTL.
- Keyboard-operable export button; disabled until a full valid reading exists.
- No horizontal overflow at 390px or 1440px in either locale.
- CSV is produced locally via `URL.createObjectURL`; no network call.

## Evidence assets

Screenshots: `screenshots/tool-074-en-empty.png`, `...-en-normal.png`, `...-en-severe.png`, `...-en-mobile-full.png`, `...-ar-empty.png`, `...-ar-severe.png`, `...-ar-mobile-full.png`.  
CSV: `downloads/tool-074-blood-pressure-reading.csv`.
