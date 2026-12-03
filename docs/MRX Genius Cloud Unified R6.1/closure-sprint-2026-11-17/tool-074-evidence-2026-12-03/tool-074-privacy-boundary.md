# Tool 074 — Privacy and Safety Boundary

## Data-flow statement

Tool 074 is a **client-only, single-reading calculator**. The entered systolic and diastolic values are held in React component state for the current page session, used by the deterministic engine, optionally written to a user-downloaded CSV, and then discarded when the page is left. No account, server record, database row, analytics event or AI provider receives the reading.

There is no Tool 074 migration, table, RLS policy, Supabase client call, session write, cloud upload or AI transfer. None was added.

## Static evidence

`lib/tools/r6/tool-074-blood-pressure-tracker-privacy.test.ts` (5 tests) asserts:

1. No `localStorage`, `sessionStorage`, `document.cookie`, `indexedDB`, draft, save, load or clear-draft call in the Tool 074 component, engine, schema, pipeline, adapter, GENIUS surface or contract.
2. No `fetch`, `XMLHttpRequest`, Supabase, database, snapshot or Bio-Dashboard call in those files.
3. No AI context, `buildAiContext`, explainer or provider import in the Tool 074 path.
4. No fabricated timestamp; the legacy `1970-01-01T00:00:00.000Z` is absent.
5. The Tool 074 slug is present in the R6 exemption set and the shared AI explainer exclusion set, preventing a generic shell from adding an AI result surface.

## Browser network evidence

`artifacts/tool-074-browser-matrix.json`:

- **51/51** checks passed.
- **0** console errors.
- **0** health/AI provider requests.
- **0** sensitive requests matching `systolic_mmhg`, `diastolic_mmhg` or `blood-pressure-reading-v1`.
- The only API requests observed were the page's existing `/api/seo/keywords?lang=ar` and `/api/geo`; neither contains a reading and neither is a health-data write.

## UI evidence

- Starts EMPTY; no 120/80 defaults and no empty→zero coercion.
- No draft, load, save, clear-draft, Bio-Dashboard, history, rating or AI controls.
- Severe guidance is symptom- and recheck-dependent; the UI explicitly says it “does not assess symptoms or determine an emergency”.
- The three clinical fields are literal `NOT_AVAILABLE`, with explicit reasons and `confidence: null`, `reference_range: null`, `dataQuality: "not_assessed"`.
- The CSV is generated locally with `URL.createObjectURL`; the browser test captures it and confirms 16 rows.

## Residual risk

- Browser extensions, the operating system, or a user's own screenshot/export can copy data after it is displayed. Those are outside the application's control and are not claimed to be prevented.
- The page still loads existing site analytics/SEO endpoints; they were checked and do not receive readings.
- E5 deployment observation would be required to re-verify the network claim in a production environment. That gate is BLOCKED.
