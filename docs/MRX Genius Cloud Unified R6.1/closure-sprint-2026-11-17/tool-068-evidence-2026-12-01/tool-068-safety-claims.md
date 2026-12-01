# Tool 068 — safety and suppressed claims

## Rule

No clinical claim is evaluated. Every clinical assertion below is recorded as E0, has no source, is suppressed, and is pending specialist approval. None appears in an output, warning, score or recommendation.

| ID | Suppressed claim | Level | Status |
|---|---|---|---|
| C-068-01 | A palpable subareolar lump under 2 cm with under 12 weeks is early budding gynecomastia | E0 | PENDING_SPECIALIST_APPROVAL |
| C-068-02 | A lump of 2 cm or more or 12 weeks is progressive glandular gynecomastia | E0 | PENDING_SPECIALIST_APPROVAL |
| C-068-03 | 24 weeks or more establishes fibrotic tissue | E0 | PENDING_SPECIALIST_APPROVAL |
| C-068-04 | 8 to 24 weeks means moderate fibrosis risk | E0 | PENDING_SPECIALIST_APPROVAL |
| C-068-05 | Fibrotic tissue rarely resolves pharmacologically after 24 weeks | E0 | PENDING_SPECIALIST_APPROVAL |
| C-068-06 | Self-reported stage determines escalation need | E0 | PENDING_SPECIALIST_APPROVAL |
| C-068-07 | Reported prolactin context requires prolactin and estradiol evaluation | E0 | PENDING_SPECIALIST_APPROVAL |
| C-068-08 | Self-report can stage gynecomastia without examination | E0 | PENDING_SPECIALIST_APPROVAL |
| C-068-09 | Size and duration determine fibrosis | E0 | PENDING_SPECIALIST_APPROVAL |
| C-068-10 | Tenderness without a lump is subclinical gynecomastia | E0 | PENDING_SPECIALIST_APPROVAL |
| C-068-11 | Visible enlargement proves glandular tissue | E0 | PENDING_SPECIALIST_APPROVAL |
| C-068-12 | Galactorrhea proves prolactin involvement | E0 | PENDING_SPECIALIST_APPROVAL |
| C-068-13 | A 19-nor compound proves prolactin involvement | E0 | PENDING_SPECIALIST_APPROVAL |
| C-068-14 | Tissue stage predicts surgery or medical treatment | E0 | PENDING_SPECIALIST_APPROVAL |
| C-068-15 | A confidence of 0.8 or 0.7 can be attached | E0 | PENDING_SPECIALIST_APPROVAL |
| C-068-16 | A 0-to-3 stage range applies to everyone | E0 | PENDING_SPECIALIST_APPROVAL |
| C-068-17 | History, auto-saved drafts, Bio-Dashboard, AI or cloud transfer may be used | E0 | PENDING_SPECIALIST_APPROVAL |

## Explicit N/A outputs

| Field | Literal |
|---|---|
| tissue_stage | NOT_AVAILABLE |
| fibrosis_status | NOT_AVAILABLE |
| clinical_assessment | NOT_AVAILABLE |
| escalation | NOT_AVAILABLE |
| clinical_warnings | NOT_AVAILABLE |
| individual_prediction | NOT_AVAILABLE |
| recommendation | NOT_AVAILABLE |
| reference_range | null |
| confidence | null |
| dataQuality | not_assessed |
| claims_suppressed | 17 |

## Forbidden output wording

No early-budding, progressive-glandular, established-fibrotic, moderate-risk, subclinical-sensitivity, clinical_evaluation_advised, fibrotic_tissue_rarely, prolactin_co_factor, Simon stage, 0-to-3 range, 0.8 or 0.7 confidence, treatment recommendation or reassurance.

The browser matrix checked these tokens and found none. The safety and limitations text states what the page cannot do; it does not diagnose or advise.
