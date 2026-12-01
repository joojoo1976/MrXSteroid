# Tool 064 — privacy and dataflow report (2026-11-30)

## Data minimisation

064 accepts only:

1. months since last cycle (0–36);
2. optional self-reported sleep hours (0–14).

No name, age, date of birth, contact, medication, dose, semen-analysis result, image, location, account or device identifier is required.

## Storage

- No `localStorage`, `sessionStorage`, IndexedDB or cookie write by 064.
- No `loadDraft`, `saveDraft`, `commitDashboardSnapshot` or `buildAiContext`.
- No auto-draft, history or cross-device sync.
- The UI test spies on `Storage.prototype.getItem/setItem`; zero calls.
- Browser capture compares storage before/after and scans for health tokens.

## Network

- No `fetch`, XHR or beacon carrying a health value.
- No Supabase, DB, RLS, migration or storage bucket.
- No AI provider call; the route is in `SmartToolsAIExperience`'s suppression list.
- No analytics event with the entered value.
- Browser: 54 requests, 0 health API, 0 health external, 0 console errors.

## AI

064 has no AI panel and no AI context. The shared wrapper explicitly excludes `tool-064-sperm-production-optimizer`. The AI test renders the route and asserts the explainer is absent.

## Cross-tool

063 and 065 are anchor links only. Nothing is prefilled or transferred; the user would have to re-enter values manually. There is no session handoff.

## Export

The CSV is generated in the browser from the current result. It contains the entered duration and explicit N/A fields. It is not uploaded. The user controls the downloaded file.

## Residual risk

Browser extensions, the hosting shell and the user's device are outside the tool's control. 064 makes no claim about them. Server access logs may record a page request URL (no health value is in the query string).
