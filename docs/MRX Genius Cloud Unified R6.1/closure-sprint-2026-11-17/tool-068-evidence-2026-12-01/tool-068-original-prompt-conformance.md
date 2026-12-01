# Tool 068 — original prompt conformance

| Directive | Implementation | Status |
|---|---|---|
| Replace unsupported staging/fibrosis/escalation with a descriptive self-report observation record | Seven observations, optional size, duration; all clinical layers N/A | PASS |
| No clinical assessment without approval | tissue_stage, fibrosis_status, clinical_assessment, escalation, clinical_warnings all NOT_AVAILABLE | PASS |
| Exact N/A outputs | All requested literals present; reference_range null; confidence null; dataQuality not_assessed | PASS |
| Suppressed claims E0 | 17 claims, all E0/suppressed, zero source URLs | PASS |
| Remove 2 cm / 12-week / 8-week / 24-week cut-offs | No cut-off in engine, schema, UI or output | PASS |
| Remove progression_stage, fibrosis_risk, escalation_needed, prolactin_involved | Strict schema rejects all four | PASS |
| Remove fake 0.8/0.7 confidence and 0-to-3 reference range | confidence null; reference_range null | PASS |
| Remove auto-draft, localStorage, cloud, Bio-Dashboard, AI health transfer | No adapter, no writes, no calls | PASS |
| Strict Input -> Validated Input -> Descriptive Engine -> Full Result Validation -> Descriptive Validation -> Canonical ToolOutput | Implemented in pipeline | PASS |
| Five UI states EMPTY/PARTIAL/INVALID/FULL/DEGRADED | State model and tests | PASS |
| Contract states EMPTY/PARTIAL/INVALID/READY | evaluateGynecomastiaDraft | PASS |
| GENIUS-12 fixed order | 12 boxes, data-r6-box 1..12 | PASS |
| CORE-5 [2,3,7,9,12] | data-core c1..c5 on those boxes | PASS |
| Unavailable boxes show NOT_AVAILABLE with reason | Boxes 3 and 5 explicit; N/A section reasons | PASS |
| No unapproved history, rating, sensitivity or clinical what-if | No history; no rating; Box 5 unavailable | PASS |
| Atomic ledger; no denominator manipulation | 60 applicable rows; 60 PASS; formula stated | PASS |
| PASS_WITH_GAP excluded from strict numerator | No PASS_WITH_GAP used | PASS |
| BLOCKED/PENDING_OWNER remain in denominator if applicable | Zero such local rows; E4/E5 declared separately | PASS |
| N/A needs a documented reason | NO_APPROVED_* reason literals | PASS |
| Independent branch feat/tool-068-gynecomastia-tracker | Branch created from sealed 067 | PASS |
| No force push, merge, rebase, reset, clean, deploy, DB/migration/RLS | None performed | PASS |
| Preserve 066 and 067 | Parent tree untouched; 066/067 source unchanged | PASS |
| After 068 seal, proceed to 069 then 070 | 068 evidence closure is current step; 069/070 remain queued | PENDING NEXT |

## Non-goals respected

- No clinical source is claimed.
- No physical examination is simulated.
- No stage, grade, severity, warning, escalation, prediction, reference range or recommendation is produced.
- No health data is persisted or sent to AI.

## Wording

The only permitted evidence statement is E3-local 60/60 applicable atomic requirements PASS, with E4 BLOCKED, E5 NOT RUN, owner PENDING and NOT RELEASED.
