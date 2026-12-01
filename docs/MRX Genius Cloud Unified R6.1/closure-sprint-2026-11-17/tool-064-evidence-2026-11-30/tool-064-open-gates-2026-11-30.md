# Tool 064 — open gates and owner decisions (2026-11-30)

Tool 064 is **not released**. The following gates cannot be closed by local code, tests or screenshots.

| Gate | State | Why it is open | What would close it |
|---|---|---|---|
| D-CLIN | BLOCKED | No approved spermatogenesis, fertility, recovery, HCG/age/sleep/training or individual-prediction model | Clinical owner approves a specific model, population, inputs, outputs, limitations and evidence grade |
| D-C4 | BLOCKED | Cross-tool governance decision not approved | Written decision on allowed cross-tool data flow; 064 currently uses manual re-entry only |
| D-C5 | BLOCKED | Data-governance decision not approved | Approved data classification, retention, consent and AI-transfer policy |
| E4 | BLOCKED | No approved deployment | Authorized deployment with environment, rollback and monitoring plan |
| E5 | NOT RUN | No production observation | Post-deployment monitoring and incident review |
| Owner Acceptance | PENDING_OWNER | Not recorded | Explicit owner sign-off on scope, wording and residual risk |
| Release | BLOCKED | Status is NOT RELEASED | Release decision after the gates above |

## Owner decisions requested

1. **Clinical scope:** confirm 064 stays descriptive (calendar arithmetic only) until an approved fertility/spermatogenesis model exists. If a model is proposed, specify source, population, validation and permissible claims.
2. **Tool name:** accept "Sperm Production Optimizer" with the "Descriptive only / No approved fertility model" badge, or rename to avoid implying an optimizer.
3. **Sleep field:** accept optional self-reported sleep as context-only, or remove the field entirely to minimise interpretive risk.
4. **Calendar blocks:** accept twelve-week calendar blocks with explicit "not a biological threshold" copy, or remove block display.
5. **Cross-tool:** confirm manual re-entry to 063/065 is the only permitted handoff.
6. **Evidence:** accept E3-local 94.25% as the current ceiling, with the one documented DEGRADED gap.

## What is not being requested

No approval is requested for a score, recovery prediction, fertility assessment, medication recommendation, reference range, confidence value or AI transfer. Those remain out of scope.

## If a gate stays open

064 remains published as a descriptive page at E3-local, marked NOT RELEASED for R6.1 closure. No local action can convert D-CLIN, D-C4/D-C5, E4, E5 or Owner Acceptance into PASS.
