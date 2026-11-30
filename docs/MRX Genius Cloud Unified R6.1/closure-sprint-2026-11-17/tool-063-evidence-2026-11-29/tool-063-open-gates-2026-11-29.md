# Tool 063 — open gates and owner decisions (2026-11-29)

Status: **E3-local evidence only. NOT RELEASED. E4 NOT RUN. E5 NOT RUN.**
Owner: **PENDING_OWNER**.

| Gate | ID | State | What is needed | Owner |
|---|---|---|---|---|
| Clinical model approval | D-CLIN | **BLOCKED** | Approve a sourced suppression-depth / recovery model, or keep 063 descriptive permanently. No model is approved; 063 returns N/A. | Clinical owner |
| Cross-tool governance | D-C4 | **BLOCKED** | Approve cross-tool link/manual re-entry policy. 063 only links out; no handoff. | Product + clinical |
| Data governance | D-C5 | **BLOCKED** | Approve health-data handling for any future persistence/AI. 063 currently stores nothing. | Privacy / security |
| E4 deployment | E4 | **BLOCKED** | Authorized deployment and post-deploy verification. No deploy was attempted. | Release owner |
| E5 release | E5 | **NOT RUN** | E4 + owner acceptance + release decision first. | Release owner |
| Owner acceptance | OWNER | **PENDING_OWNER** | Written acceptance of descriptive-only scope, copy and residual risk. | Product owner |
| Release | REL | **NOT RELEASED** | All gates above. | Release owner |

## Exact owner questions

1. **D-CLIN:** Do you approve a sourced clinical model for suppression depth and
   recovery? If yes, provide the source, formula, eligible population,
   limitations, reference intervals and confidence method. If no, confirm 063
   stays descriptive-only.
2. **D-C4/C5:** May 063 keep outbound links to 062/064 with manual re-entry only,
   and no storage, AI, dashboard, session or cloud transfer?
3. **Residual risk:** Do you accept that the words “mild / moderate / severe”
   remain selectable as *self-reported context* only, with explicit copy that
   they are not confirmed medical levels?
4. **E4/E5:** Which environment and approver are authorized for deployment and
   release, after the scientific and privacy review?
5. **Owner acceptance:** Sign the descriptive-only scope and the 94.25%
   E3-local ledger, or record the rejected rows.

## Not claimed

- Not 100%.
- Not E4.
- Not E5.
- Not released.
- Not clinically validated.
- Not a diagnosis, risk score, screening interval, referral, prescription,
  fertility assessment or PCT protocol.

Until every gate is closed, the only honest status is:
**implementation complete, E3-local, NOT RELEASED.**
