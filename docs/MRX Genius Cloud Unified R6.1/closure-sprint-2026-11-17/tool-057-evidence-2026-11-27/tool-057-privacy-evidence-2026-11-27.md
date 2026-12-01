# Tool 057 — Privacy and Data-Flow Evidence

**Data class:** health-adjacent (total testosterone, SHBG, albumin). Treated as sensitive even though the values are entered manually.

## 1. Data flow

| Step | Location | Persistence | Network |
| --- | --- | --- | --- |
| Entry | React state in the browser tab | memory only, cleared on unmount/reload | none |
| Validation | `evaluateFreeTestosteroneDraft` (pure) | none | none |
| Calculation | pure engine (in-process) | none | none |
| Envelope | in-memory `ToolOutput` | none | none |
| Render | React DOM | none | none |
| CSV export | Blob + object URL in the browser | no server round-trip; file goes to the user's download folder | none |

## 2. What is absent (source-asserted)

| Capability | Evidence |
| --- | --- |
| No `localStorage` / `sessionStorage` / `indexedDB` / cookies | source scan + `Storage.prototype` spy test (0 calls) + `data-r6-persistence="none"` |
| No draft save/restore | no `saveDraft` / `loadDraft` / `commitDashboardSnapshot` in the source |
| No `fetch` / XHR / WebSocket / Supabase / AI provider | source scan of engine, contract, pipeline, component, GENIUS |
| No analytics or telemetry in the tool | component imports only React, registry, pipeline, contract, GENIUS, i18n |
| No server action or route handler for 057 | the page is a server component that renders the client tool; no 057 API route exists |
| No logging of values | no `console.*` in engine/contract/pipeline; the component logs nothing |
| No AI | `TOOL_057_CAPABILITY.cannot` states it; no model import exists |

## 3. Retention

Nothing is retained by the application. Reloading the page destroys the values. The only copy is what the user chooses to download as CSV, plus whatever the browser itself retains (history/back-forward cache), which the application does not control.

## 4. Residual risks

1. **Browser/OS level:** page history and the download folder are outside the app's control.
2. **Shared device:** because there is no persistence, the next user cannot see previous values, but an open tab remains visible until closed.
3. **Server request logs:** the Next.js dev/prod server may log the URL (not the values, which are never sent).
4. **CSV file:** once downloaded it is unprotected plain text; the UI does not claim otherwise.

## 5. Verdict

**Privacy = PASS within scope (E3): no collection, no transmission, no storage, no AI.** W18 (persistence) remains open and is *not* needed for this tool to function.
