# Tool 065 — privacy and dataflow report (2026-12-01)

## Data minimisation

065 accepts only:

1. testosterone mg per administration (1–500);
2. administrations per week (0.5–14).

No name, age, date of birth, contact, medication, body fat, inhibitor, E2 result, image, location, account or device identifier is required.

## Storage

- No `localStorage`, `sessionStorage`, IndexedDB or cookie write by the 065 component.
- No `loadDraft`, `saveDraft`, `commitDashboardSnapshot` or `buildAiContext`.
- No auto-draft, history or cross-device sync.
- The UI test spies on `Storage.prototype.getItem/setItem`; zero health calls.
- Browser capture compares storage before/after and scans for health tokens: no health value found.

Disclosure: the site shell writes a locale cookie (`mrx_locale`) and unrelated UI preference keys. Browser capture observed 6 preference keys in EN and 3 in AR, 0 session entries; none contains a dose, frequency or clinical field.

## Network

- No `fetch`, XHR or beacon carrying a health value.
- No Supabase, DB, RLS, migration or storage bucket.
- No AI provider call; the route is in `SmartToolsAIExperience`'s suppression list.
- No analytics event with the entered value.
- Browser: 54 requests, 0 health API, 0 health external, 0 console errors.

## AI

065 has no AI panel and no AI context. The shared wrapper explicitly excludes `tool-065-aromatase-conversion-calculator`. The AI test renders the route and asserts the explainer is absent.

## Cross-tool

060 and 066 are anchor links only. Nothing is prefilled or transferred; the user must re-enter values manually. There is no session handoff.

## Export

The CSV is generated in the browser from the current result. It contains the entered dose/frequency and explicit N/A fields. It is not uploaded. The user controls the downloaded file.

## Residual risk

Browser extensions, the hosting shell and the user's device are outside the tool's control. 065 makes no claim about them. Server access logs may record a page request URL; no health value is in the query string.

