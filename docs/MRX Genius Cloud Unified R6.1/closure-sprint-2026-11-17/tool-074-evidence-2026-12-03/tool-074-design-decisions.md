# Tool 074 — Design and Clinical-Safety Decisions

## Scope

The tool records **one** adult brachial blood-pressure reading, classifies it against AHA/ACC 2025 reference categories, and computes two arithmetic derivatives: MAP and pulse pressure. It does not diagnose, stage a person over time, predict risk, select treatment or decide an emergency.

## Decisions

| Decision | Why | Consequence |
| --- | --- | --- |
| Start EMPTY; no 120/80 defaults | A default is a fabricated reading. | No result until both fields contain real values. |
| Empty remains empty; no `Number(value \|\| 0)` | Zero is not a measurement and can create a false category. | PARTIAL state, no result. |
| Remove `heart_rate_bpm` | It had no calculation, display, CSV or approved purpose. Accepting unused health data increases privacy surface. | Strict schema rejects it; documented as an unapproved purpose. |
| Keep 70–240 / 40–150 bounds | These are plausibility guards from the legacy contract, not diagnostic thresholds. | Out-of-range values show a field error; they are never clamped. |
| Use only AHA category cut-offs | The source supports Normal/Elevated/Stage 1/Stage 2/Severe; no new threshold was invented. | Boundaries are tested, including exactly 180/120 = Stage 2 and 181/120/180/121 = Severe. |
| No emergency determination | A number alone cannot establish an emergency; symptoms and a repeat reading are required. | `emergency_determination = NOT_AVAILABLE`; severe copy gives recheck/clinician/emergency-if-symptoms guidance. |
| Show MAP and PP as arithmetic only | Neither is a treatment target, perfusion measure, stiffness diagnosis or CVD diagnosis. | Explicit disclaimers; no target line; no colour implying treatment success. |
| No what-if, trend, average or projection | A scenario surface would imply forecasting or threshold projection without an approved model. | Single-reading scope; catalog copy no longer says “trend” or “projection”. |
| No AI result explanation | Sending a reading to an AI provider would be a health-data transfer without approval. | Shared AI shell excluded; deterministic explanation only. |
| No history or rating | W18 has not approved persistence or rating. | Both surfaces absent; ledger row is PENDING. |
| Local CSV only | The user may keep their own record without a server write. | 16-row local download; no network; explicit N/A rows. |
| Metric-only mmHg | Blood pressure is conventionally reported in mmHg; a unit toggle could mislabel a value without rescaling. | Unit toggle absent; limitation stated. |
| Flat route remains a redirect | Existing links must not break. | 308 to the canonical hierarchical route. |

## What would require a new decision

Diagnosis, staging over time, treatment targets, medication advice, risk prediction, symptom triage, AI explanation, persistence/history, rating, unit conversion, or any new threshold would each require explicit clinical/source approval and new tests. None is silently enabled by this closure.
