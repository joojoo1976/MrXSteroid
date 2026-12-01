# Tool 068 — architecture and pipeline report

## Contract chain

Strict Input -> Validated Input -> Descriptive Engine -> Full Result Validation -> Descriptive Validation -> Canonical ToolOutput.

1. Strict Input: components/tools/tool-068-gynecomastia-tracker.tsx holds a seven-field draft. No value is derived from another field except the conditional size rule.
2. Validated Input: lib/tools/r6/tool-068-gynecomastia-tracker-contract.ts parses independent text fields, applies form bounds, localises errors and produces a Tool068Input only when the contract state is READY.
3. Descriptive Engine: lib/tools/engines/tool-068-gynecomastia-tracker.ts parses GynecomastiaInputSchema and returns the seven observations verbatim plus record_id.
4. Full Result Validation: GynecomastiaObservationSchema and GynecomastiaResultSchema are strict. The result extension adds eight N/A fields with reason literals, null reference range, null confidence, not_assessed data quality and claims_suppressed=17.
5. Descriptive Validation: toDescriptiveGynecomastiaResult validates the observation and copies it without adding a score, stage, grade or recommendation.
6. Canonical ToolOutput: buildGynecomastiaOutputFromResult validates the final envelope with GynecomastiaOutputSchema, produces 12 findings and a provenance record with unit observation.

## Invariants

- No arithmetic on health observations.
- No clinical threshold, cut-off or range.
- No boolean inference from another observation.
- lump_size_cm is nullable and may be non-null only when has_palpable_lump is true.
- duration_weeks is an integer form bound 0-520; it is not a clinical range.
- lump_size_cm is a form bound 0.1-10 cm; it is not a clinical range.
- The key findings contain seven observations and five N/A findings; no warning or escalation finding exists.
- The result is deterministic for a fixed input and injected timestamp.

## Failure paths

| Failure | Behaviour |
|---|---|
| Unknown input key | Zod strict rejects; no result |
| Missing required observation | PARTIAL; no result |
| Non-integer or non-numeric duration | INVALID; field alert; no result |
| Duration outside 0-520 | INVALID; field alert; no result |
| Size without a palpable lump | INVALID; field alert; no result |
| Size outside 0.1-10 or >1 decimal | INVALID; field alert; no result |
| Guarded pipeline returns not ok | DEGRADED; no record; no export |
| Output schema failure | DEGRADED; no record; no export |

## Persistence boundary

The component has no storage, draft, dashboard, AI, network or database call. The only side effect is a local CSV download from an already-validated record.

## Evidence status

E3-local implementation evidence only. The architecture does not imply clinical validation, E4 hosted runtime approval or E5 release.
