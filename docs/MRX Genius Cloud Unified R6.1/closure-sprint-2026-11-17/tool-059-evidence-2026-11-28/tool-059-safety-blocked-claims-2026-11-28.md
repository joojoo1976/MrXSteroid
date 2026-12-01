# Tool 059 — Safety, Suppressed Claims and Open Gates

## 1. Decision

The legacy receptor score and recommendations were removed. The tool now
describes four self-reported values and one arithmetic subtraction. No receptor
claim is evaluated or implied.

## 2. Suppressed claims (E0, no source)

| ID | Suppressed claim | Why it is not evaluated | Status |
|---|---|---|---|
| C-059-01 | High sleep increases androgen-receptor sensitivity | Sleep duration does not measure receptor sensitivity; no approved receptor assay/model is cited | PENDING_SPECIALIST_APPROVAL |
| C-059-02 | Training 4–5 days/week upregulates receptors | Training days are not a receptor measurement; upregulation is tissue- and context-specific | PENDING_SPECIALIST_APPROVAL |
| C-059-03 | A cycle break resets/restores receptor responsiveness | No validated “reset” construct or reference | PENDING_SPECIALIST_APPROVAL |
| C-059-04 | A longer cycle week downregulates receptors | Cycle timing is not receptor activity; causality unsupported | PENDING_SPECIALIST_APPROVAL |
| C-059-05 | These inputs estimate receptor activity/sensitivity | Four self-reports cannot identify receptor density or sensitivity | PENDING_SPECIALIST_APPROVAL |
| C-059-06 | The context predicts androgen/treatment response | No validated predictive model, population or calibration | PENDING_SPECIALIST_APPROVAL |
| C-059-07 | A supplement/dose/cycle/protocol optimizes receptor response | Would be treatment advice without approval or evidence | PENDING_SPECIALIST_APPROVAL |

Each claim is `suppressed: true`, `evidenceLevel: 'E0'`, `source: null`,
`publisher: null`, `reviewedOn: null`. The UI states “7 suppressed claims.”

## 3. Prohibited outputs — verified absent

| Prohibited output | Verification |
|---|---|
| Receptor score / band / percentile | Result schema has no such field; negative source test; component test |
| Receptor activity value | Literal `NOT_AVAILABLE` with reason |
| Clinical assessment / reference range | Literal `NOT_AVAILABLE` / `null` |
| Dose, cycle, protocol, supplement advice | No strings or generator; safety copy only |
| Confidence | `null`; no numeric confidence |
| Diagnosis or treatment claim | Disclaimer and safety panel; no diagnostic logic |
| Persistence / AI / transfer | No storage, fetch, provider or analytics code |
| Fake timestamp | Runtime timestamp only; no `1970-01-01` |

## 4. Missing-evidence behavior

- Receptor activity: `NOT_AVAILABLE` / `UNMEASURABLE_RECEPTOR_SENSITIVITY`.
- Clinical assessment: `NOT_AVAILABLE` / `PENDING_D_C4_D_CLIN`.
- Reference range: `null`.
- Approved clinical sources: 0.
- If an input is missing or invalid: no result, no substitute, no estimate.

## 5. Open gates

| Gate | State | Authority | What is required | Effect on 059 |
|---|---|---|---|---|
| D-C4 evidence pack for receptor claims | BLOCKED | Clinical evidence owner / specialist | Approved source pack with population, assay, date and applicability | Claims remain suppressed; no score |
| D-CLIN clinical safety | BLOCKED | Clinical safety owner | Review of wording and scope; no diagnosis/treatment advice | Descriptive scope only |
| ACC-R6.1-4.a owner acceptance | PENDING_OWNER | Tool owner | Written acceptance of the descriptive contract and gaps | Outside numerator |
| W18 persistence | NOT APPROVED | Privacy/product owner | Consent, retention, deletion and security design | No history/drafts |
| E4 runtime/release | NOT AUTHORIZED | Release owner | Authorized deployment, live URL, deployment ID, matching SHA, owner approvals | E3-local only; not released |
| Rating/feedback model | NOT AVAILABLE | Product owner | Approved rating model and persistence | Box 12 gap; no rating |

These gates do not stop later tools. They stop only claims that depend on them.

## 6. Out-of-scope issues (not fixed here)

1. **Transient full-repo `tsc` failure, externally resolved**: at 09:2x,
   `server/payments/quote.ts(22,5)` imported `PENDING_TAX_POLICY`, absent from
   the concurrently modified `server/payments/tax.ts`. Both files were already
   dirty and unrelated to 059, and no 059 file was changed to address it. A
   later full `tsc --noEmit` exited 0; the isolated scoped 059 typecheck was 0
   throughout. The transient state is recorded, not hidden or “fixed” here.
2. **Main-tree build interruption**: the main-tree `next build` was interrupted
   by the tool timeout during type checking. The isolated copy build then passed
   505/505 static pages, including the 059 route. This is an environment/order
   issue, not a 059 code failure.
3. **Prior 058 wider-suite failures**: eight failures/five skips remain as
   recorded by 058; they are not reclassified or fixed here.
4. **Local dev server**: local screenshots are E3-local, not E4 and not release.

## 7. Safety conclusion

The tool is safe only in its reduced descriptive scope. It is not a receptor
optimizer in any clinical sense; the name is retained for identity continuity,
while the subtitle and body explicitly deny receptor measurement.
