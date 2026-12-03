# Tool 074 — R2 Contract and Guarded Pipeline Evidence

**Files:** `lib/tools/r6/tool-074-blood-pressure-tracker-contract.ts`, `...-pipeline.ts`, `lib/tools/schemas/tool-074-blood-pressure-tracker.ts`.  
**Tests:** contract 10/10, pipeline 6/6, schema 10/10.

## Pipeline order (exact)

```text
Strict Input
  -> Validated Input
  -> Deterministic Engine
  -> Full Result Validation
  -> Descriptive Validation
  -> Canonical ToolOutput
```

Each stage is guarded. A failure returns `{ ok: false, error }`; the engine result is never returned directly. The compatibility adapter calls the pipeline and throws only at its outer boundary, preserving the old adapter import surface without exposing a raw result.

## Contract guarantees

| Guarantee | Test |
| --- | --- |
| starts with two blank fields and no invented 120/80 | `starts with two blank fields and no invented default` |
| PARTIAL until both inputs exist | `keeps PARTIAL until both values are present` |
| Western and Arabic-Indic digits accepted | `accepts Western and Arabic-Indic digits` |
| malformed numbers rejected, not coerced | `rejects malformed numbers instead of coercing them` |
| reversed/out-of-range rejected without clamping | `rejects reversed and out-of-range values without clamping` |
| DEGRADED maps honestly | `maps DEGRADED honestly rather than hiding it` |
| exactly 8 suppressed claims, no source, E0 | `records eight suppressed claims with no source and E0 status` |
| only manual re-entry links | `links only to manual re-entry destinations` |
| 16-row CSV, N/A clinical fields, no history | `exports a 16-row CSV with N/A clinical fields and no history` |
| no persistence/network/AI in contract | `has no persistence, network or AI call in the contract` |

## Pipeline guarantees

| Guarantee | Test |
| --- | --- |
| canonical `ToolOutput` from validated input | `produces the canonical ToolOutput envelope from validated input` |
| invalid input returns `{ ok:false }`, not raw engine output | `returns { ok: false } rather than raw engine output for invalid input` |
| heart rate / medication context rejected | `does not accept heart rate or unapproved medication context` |
| exact observation echo and strictness | `keeps the observation exact and strict` |
| added unapproved output field rejected | `rejects an output with an added unapproved field` |
| calculator alias uses the same guarded function | `exposes the same guarded function under the calculator alias` |

## Strictness

- Input, observation, result and output schemas are strict.
- No `z.any()`, `.passthrough()` or `.catchall()` exists in the Tool 074 schema; a static test enforces this.
- `keyFindings`, `provenance` and `seoLinks` are typed; the legacy `z.any()` is gone.
- `heart_rate_bpm` is rejected as an unknown key, not silently stripped.
- `record_id` is the literal `blood-pressure-reading-v1`.
- Clinical fields are literal `NOT_AVAILABLE`; `reference_range` and `confidence` are null; `dataQuality` is `not_assessed`.

## Scope boundary

The contract does not add a second formula, a clinical model, an emergency branch, a trend or a risk score. “Descriptive validation” checks labels, counts and N/A reasons; it does not invent clinical meaning.
