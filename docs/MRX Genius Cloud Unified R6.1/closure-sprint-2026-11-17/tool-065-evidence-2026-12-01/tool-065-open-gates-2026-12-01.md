# Tool 065 — open gates and owner decisions (2026-12-01)

Tool 065 is **not released**. The following gates cannot be closed by local code, tests or screenshots.

| Gate | State | Why it is open | What would close it |
|---|---|---|---|
| D-CLIN | BLOCKED | No approved estradiol/aromatization, body-fat, inhibitor, band or individual-response model | Clinical owner approves a specific model, population, inputs, outputs, limitations and evidence grade |
| D-C4 | BLOCKED | Cross-tool governance decision not approved | Written decision on allowed cross-tool data flow; 065 currently uses manual re-entry only |
| D-C5 | BLOCKED | Data-governance decision not approved | Approved data classification, retention, consent and AI-transfer policy |
| E4 | BLOCKED | No approved deployment | Authorized deployment with environment, rollback and monitoring plan |
| E5 | NOT RUN | No production observation | Post-deployment monitoring and incident review |
| Owner Acceptance | PENDING_OWNER | Not recorded | Explicit owner sign-off on scope, wording and residual risk |
| Release | BLOCKED | Status is NOT RELEASED | Release decision after the gates above |

## Owner decisions requested

1. **Clinical scope:** confirm 065 stays descriptive (dose × frequency arithmetic only) until an approved aromatization/E2 model exists. If a model is proposed, specify source, population, validation and permissible claims.
2. **Tool name:** accept "Aromatase Conversion Calculator" with the "Descriptive only / No approved aromatization model" badge, or rename to avoid implying E2 conversion.
3. **Labels:** accept weekly and average-daily testosterone exposure as the only outputs, with no E2/band/inhibitor panel.
4. **Frequency range:** accept 0.5–14 administrations/week as descriptive input, or narrow it to supported schedules.
5. **Cross-tool:** confirm manual re-entry to 060/066 is the only permitted handoff.
6. **Evidence:** accept E3-local 94.25% as the current ceiling, with the one documented DEGRADED gap.

## What is not being requested

No approval is requested for an E2 estimate, aromatization rate, band, inhibitor dose, body-fat factor, individual prediction, medication recommendation, reference range, confidence value or AI transfer. Those remain out of scope.

## If a gate stays open

065 remains a descriptive page at E3-local, marked NOT RELEASED for R6.1 closure. No local action can convert D-CLIN, D-C4/D-C5, E4, E5 or Owner Acceptance into PASS.

