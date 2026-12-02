# Tool 072 — Privacy and Data-Flow Boundary

## Allowed

- Local React state for the current form session.
- Deterministic in-browser computation and a user-initiated CSV download.
- Exact input echo in the canonical output.

## Prohibited and verified absent

| Channel | Status |
|---|---|
| `fetch` / XHR / sendBeacon with health values | Absent |
| Supabase or any database write | Absent |
| localStorage / sessionStorage / IndexedDB | Absent |
| Auto-draft or background save | Absent |
| Bio-dashboard write | Absent |
| AI explainer or LLM context | Suppressed for this route |
| History, rating, trend, persistence | Not available under W18 |
| External analytics payload containing entries | Absent in local browser capture |

## Browser evidence

The CDP network capture records all requests during EN/AR empty, partial, invalid and full scenarios. No request URL or POST body contains an entered field, the record ID or a health/AI provider call. The matrix is `artifacts/tool-072-browser-matrix.json`.

## Residual risk

The page is served by the shared site shell, which may issue unrelated first-party shell requests. The guard is that no Tool 072 health value appears in any request, not that the shell makes zero requests.
