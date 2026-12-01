# Tool 062 — Open Gates (2026-11-29)

**State:** safe descriptive implementation is complete locally; release is blocked by external clinical, deployment and owner gates. This document records the gates; it does not request or imply their approval.

## 1. Gate table

| Gate | State | What is missing | Effect on 062 |
|---|---|---|---|
| **D-C4** approved clinical source pack | **BLOCKED** | No approved PSA source with publisher, date, population, assay and applicability | All clinical claims remain E0 and suppressed; no threshold, band, risk or range may be emitted |
| **D-C5** approved referral/communication wording | **BLOCKED** | No approved referral wording or communication protocol | No referral, biopsy, imaging, drug or specialist instruction is shown |
| **D-CLIN** clinical model validation | **BLOCKED** | No independent clinical review or validated model | `clinical_assessment`, `risk_interpretation`, `screening_recommendation` and `velocity_interpretation` stay `NOT_AVAILABLE` |
| **E4** deployed runtime validation | **BLOCKED** | No deployment/E4 approval; no approved environment | Browser evidence is E3-local only; no deployed URL is claimed |
| **E5** post-release monitoring | **NOT RUN** | Release has not happened | No production monitoring, incident process or drift review exists |
| **Owner acceptance** | **PENDING_OWNER** | No signed owner decision | Release cannot be asserted |
| **Release decision** | **BLOCKED** | All gates above | 062 is **NOT RELEASED** |
| **W18** persistence/history/rating | **N/A for this scope** | W18 approval not granted | No draft, history, rating, DB, session or cloud write is implemented; adding one requires a new cycle |

## 2. D-C4 — clinical sources

Eight candidate sources (S-062-01…08) were identified but are **IDENTIFIED_NOT_APPROVED**. None has the approval record needed to support a clinical claim. The arithmetic itself is a local formula (E1 implementation evidence, E3 local tests), not a clinical model.

Until D-C4 is approved:

- `reference_range = null`;
- `clinical_assessment = NOT_AVAILABLE`;
- `risk_interpretation = NOT_AVAILABLE`;
- `screening_recommendation = NOT_AVAILABLE`;
- `velocity_interpretation = NOT_AVAILABLE`;
- all 12 claims stay E0/suppressed.

## 3. D-C5 — referral wording

The page deliberately contains **no referral decision**. It tells the user to discuss concerns with a qualified clinician, but does not say who should be referred, when, or for what test. Even with D-C5 approval, a referral rule would still require D-C4 and D-CLIN; wording approval alone is not a clinical model.

## 4. D-CLIN — model validation

A clinical model would need, at minimum:

1. an approved source pack with assay/population applicability;
2. explicit decision thresholds and their harms/benefits;
3. independent clinical review;
4. validation against an appropriate dataset;
5. calibration and confidence reporting;
6. a new R5/R6 requirement set and tests.

None exists. The current result schema cannot carry a band, ceiling, probability or range, by construction.

## 5. E4 and E5

- **E4:** requires an approved deployment environment and a real deployed-route test. Local `next start` on port 3102 is not E4.
- **E5:** requires release first, then production monitoring, error budgets, incident handling and periodic review. It is **not eligible to begin before release**, but that is **NOT an N/A or a pass**; it remains an open post-release gate.

## 6. W18

W18 covers persistence, history, rating and consent. This cycle implements none of them. The UI states `NOT_AVAILABLE` and does not create a workaround (no localStorage, sessionStorage, cookie, DB, cloud or URL state). W18 is therefore **N/A for the current scope**, not “passed”.

## 7. Owner decision

The owner must decide explicitly whether to:

- accept the safe descriptive MVP as E3-local only; or
- authorize a new clinical-model cycle with D-C4/D-C5/D-CLIN; or
- hold the tool.

No decision is recorded. Therefore release is **BLOCKED**, not “pending a small fix”.

## 8. Release rule

```text
Implementation complete  ≠  E3 pass  ≠  E4 pass  ≠  E5 pass  ≠  owner acceptance  ≠  released
```

062 satisfies local implementation and 94.51% of its applicable atomic checks. It does **not** satisfy E4, E5, owner acceptance or release.
