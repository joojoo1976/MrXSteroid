# Tool 059 — Guarded Pipeline and ToolOutput

## 1. Path

```
Input Schema (.strict)
  → Validated Input
  → describeReceptorContext (pure)
  → Result Schema (.strict)
  → Descriptive Result Schema (.strict)
  → ToolOutput<ReceptorContextDescriptiveResult>
  → isToolOutput guard
```

If any stage fails, `runReceptorContext` returns `{ ok: false, error }` and the
UI shows `DEGRADED` or `INVALID`. There is no fallback number.

## 2. Files

| Layer | File |
|---|---|
| Input/result schema | `lib/tools/schemas/tool-059-androgen-receptor-optimizer.ts` |
| Engine | `lib/tools/engines/tool-059-androgen-receptor-optimizer.ts` |
| Contract, claims, CSV | `lib/tools/r6/tool-059-androgen-receptor-optimizer-contract.ts` |
| Guarded pipeline | `lib/tools/r6/tool-059-androgen-receptor-optimizer-pipeline.ts` |
| Compatibility adapter | `lib/tools/adapters/tool-059-androgen-receptor-optimizer.ts` |
| Surface | `components/tools/tool-059-androgen-receptor-optimizer.tsx` |
| GENIUS-12 | `components/tools/tool-059-androgen-receptor-optimizer.genius.tsx` |
| i18n | `i18n/tool-059-androgen-receptor-optimizer.json` |

## 3. Envelope

| Envelope field | Value |
|---|---|
| toolId | registry value |
| toolSlug | registry value |
| calculatedAt / recordedAt | runtime ISO timestamp, supplied by caller |
| locale / unitSystem | caller preferences |
| accessTier | registry value |
| snapshotType | `draft` only |
| provenance.source | `manual` |
| provenance.unit | `h/week` |
| provenance.confidence | `null` |
| provenance.dataQuality | `not_assessed` |
| keyFindings | `SLEEP_DEBT`, `RECEPTOR_ACTIVITY=NOT_AVAILABLE` |
| seoLinks | registry-derived |

## 4. Error union

- Zod input error → `ok: false`; no output.
- Engine result schema error → `ok: false`; no output.
- Descriptive schema error → `ok: false`; no output.
- Envelope guard error → `ok: false` with an explicit Error.

The adapter `buildReceptorResponsivenessOutput` preserves the historic entry
point for the shared 056–060 test, but calls the same engine and the same
envelope builder. It cannot bypass the schemas.

## 5. Determinism and time

The engine receives no clock. The component supplies `new Date().toISOString()`
at render time for `calculatedAt/recordedAt`; this timestamp is metadata, not a
clinical measurement and not persisted. No fixed epoch value is injected.

## 6. Privacy

The pipeline is local and synchronous. It performs no fetch, no provider call,
no storage write, no account lookup and no analytics event.
