# Tool 063 — privacy and data-flow report (2026-11-29)

## Data flow

1. User types an integer week count and optionally selects a self-reported label.
2. The component keeps them in React state only.
3. The contract validates locally.
4. The pure engine computes three descriptive numbers in memory.
5. The guarded pipeline builds a canonical output object.
6. The UI renders it; CSV export is a local Blob download at the user's click.

No step writes to storage, a database, a session, an API, a dashboard, a
provider or a queue.

## What is collected

| Field | Sensitivity | Retention |
|---|---|---|
| `weeks_on_cycle` | health-adjacent duration | memory only; gone on reload |
| `reported_suppression_label` | self-reported health word | memory only; gone on reload |

No name, age, date of birth, lab value, image, file, account, IP or device ID is
requested by the tool. The site shell may process normal request metadata; that
is outside 063's health-data claim.

## What is not done

- No `localStorage`, `sessionStorage` or cookie write by 063.
- No `loadDraft`, `saveDraft`, `commitDashboardSnapshot` or `buildAiContext`.
- No `fetch`, XHR or beacon carrying a health value.
- No Supabase, DB, RLS, migration or storage bucket.
- No AI provider call; the route is in `SmartToolsAIExperience`'s suppression list.
- No rating, feedback, history or cross-device sync.
- No upload/camera/image path.
- No analytics event with the entered value.

## Cross-tool

062 and 064 are anchor links. Nothing is pre-filled or transferred; the user
would have to re-enter values manually on the other tool. There is no session
handoff.

## Verification

- UI test spies on `Storage.prototype.getItem/setItem`; zero calls.
- Source scan for storage/AI/network imports is clean.
- Browser capture compares storage keys before/after and scans network for
  health endpoints. Results are in `browser-evidence.json`.

## Residual risk

Browser extensions, the hosting shell and the user's own device are outside the
tool's control. 063 makes no claim about them.
