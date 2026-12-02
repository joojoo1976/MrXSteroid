# Tool 073 — Privacy Boundary

Tool: `mrx.tool.073-immune-system-optimizer`

## What is processed

Serum 25(OH)D, average sleep, training strain, infection report and supplement report — all entered by the user in the browser.

## Where it stays

- The draft lives in React state only. There is no `localStorage`, `sessionStorage`, `indexedDB`, cookie, auto-draft, Bio-Dashboard write or background sync.
- The UI performs no `fetch`, `XMLHttpRequest`, `sendBeacon` or AI call, and the adapter and engine contain no network access.
- Configuration lookup fetches nothing: the engine, contract and pipeline are pure functions.
- The CSV export is produced in the browser from a Blob and is written only when the user clicks Export. Export is disabled unless the record is `FULL`.
- `SmartToolsAIExperience` is explicitly excluded for this slug, so no AI explainer is rendered and no AI context is built for Tool 073.

## Evidence

- `logs/browser.log` — 16 scenarios / 59 checks, 0 failed, 0 console errors.
- `artifacts/tool-073-browser-matrix.json` — `healthRequests: 0`, `sensitiveRequests: 0`, `externalSensitive: 0`.
- Two third-party requests are recorded in the matrix (`grainy-gradients.vercel.app` background SVG and `ipapi.co` region lookup). Neither carries any Tool 073 field, record id or observation payload; both originate from shared site chrome and are recorded, not hidden.
- `lib/tools/r6/tool-073-privacy.test.ts` — 5 static guard tests over the UI, GENIUS, pipeline, contract, engine and adapter.

## Not done

No deploy, no database, no migration, no RLS change, no Supabase call, no telemetry for health values.
