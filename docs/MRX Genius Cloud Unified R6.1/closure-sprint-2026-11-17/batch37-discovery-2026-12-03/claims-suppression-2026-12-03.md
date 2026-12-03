# Claims Suppression Inventory — Tools 077, 078, 079

**Baseline:** `dcc58096ce64c4315efcd080d23e76012bfa4d95`
**Captured:** 2026-12-03
**Status:** read-only inventory. No claim was edited, suppressed or published by this cycle. Every “target disposition” below is **NOT YET APPLIED**.

## 1. Tool 077 — Nitric Oxide Optimizer

| ID | Claim as published | Source | Target disposition | Reason |
| --- | --- | --- | --- | --- |
| C-077-01 | “NO optimization score” 0–100 | engine lines 38–76; adapter `NO_SCORE` | **REMOVE** | Arbitrary weights, no validated instrument |
| C-077-02 | Bands `optimized-no-signaling`, `favorable-no-production`, `suboptimal-no-support`, `depleted-no-pathway` | engine lines 78–85 | **REMOVE / NOT_AVAILABLE** | Clinical-sounding classification from the score |
| C-077-03 | “Antiseptic mouthwash eradicates oral microbiome” | engine warning line 73 | **REWORD or NOT_AVAILABLE** | Absolute causal claim; no source or population |
| C-077-04 | “High sunlight/UVA releases cutaneous NO stores” | schema line 19; score +10 lines 66–68 | **REMOVE from output** | Unsupported quantitative claim |
| C-077-05 | Confidence `0.75`; reference range `60–100 score` | adapter lines 34–43 | **REMOVE** | Unsourced confidence and range |
| C-077-06 | Catalog “NO support planning” | `smartToolsCatalog8.ts` | **REWORD to descriptive observation scope** | “Planning” implies prescriptive output |
| C-077-07 | AI context with `1970-01-01T00:00:00.000Z` | component lines 57–62 and 133 | **REMOVE AI transfer** | False timestamp; no consent or typed findings |

## 2. Tool 078 — Endothelial Health Manager

| ID | Claim as published | Source | Target disposition | Reason |
| --- | --- | --- | --- | --- |
| C-078-01 | “Endothelial dysfunction risk score” 0–100 | engine lines 34–82; adapter `ENDOTHELIAL_RISK_SCORE` | **REMOVE** | Arbitrary points, no validated instrument |
| C-078-02 | Bands `pronounced-endothelial-impairment`, `moderate-dysfunction-risk`, `mild-endothelial-stress`, `resilient-intact` | engine lines 84–91 | **REMOVE / NOT_AVAILABLE** | Clinical-sounding classification |
| C-078-03 | Reference range `0–25 score` on a 0–100 result | adapter line 43 | **REMOVE** | Internal contradiction; unsourced |
| C-078-04 | SBP/glucose/CRP thresholds presented as risk evidence | engine lines 36–62 | **REWORD to observations** | Cutoffs are not diagnostic and are not sourced |
| C-078-05 | Androgen therapy adds +8 risk | engine lines 70–73 | **REMOVE from score** | No source; confounding not addressed |
| C-078-06 | Confidence `0.78` / `0.70` | adapter line 34 | **REMOVE** | Unsourced certainty |
| C-078-07 | AI context with `1970-01-01T00:00:00.000Z` | component lines 70–75 and 143 | **REMOVE AI transfer** | False timestamp; no consent or typed findings |

## 3. Tool 079 — Fat Metabolism Calculator

| ID | Claim as published | Source | Target disposition | Reason |
| --- | --- | --- | --- | --- |
| C-079-01 | “Estimated fat oxidation” to 0.1 g/hr | engine lines 47–91 | **REMOVE point estimate / NOT_AVAILABLE** | Fixed model, no measurement method |
| C-079-02 | “Estimated carb oxidation” and RER to 0.01 | engine lines 48–93 | **REMOVE point estimates** | False precision; no indirect calorimetry |
| C-079-03 | `predominantly-fat` / `balanced-crossover` / `predominantly-glycolytic` zone | engine lines 83–88 | **REWORD / NOT_AVAILABLE** | Zone labels imply measured substrate use |
| C-079-04 | “Achten FatMax model” | adapter line 40; catalog description | **REMOVE attribution** | No implemented/validated Achten method; age hard-coded |
| C-079-05 | Max HR `220 - 28` | engine line 39 | **REMOVE** | Age is not an input; estimate wrong for other ages |
| C-079-06 | Reference range `20–55 g/hr`; confidence `0.72` | adapter lines 34–43 | **REMOVE** | Unsourced range and confidence |
| C-079-07 | AI context with `1970-01-01T00:00:00.000Z` | component lines 69–74 and 148 | **REMOVE AI transfer** | False timestamp; no consent or typed findings |
| C-079-08 | Catalog “Fat oxidation rate estimator” | `smartToolsCatalog8.ts` | **REWORD to educational descriptive scope** | “Estimator” still implies a validated rate |

## 4. Cross-tool claims

| ID | Claim | Applies to | Target disposition |
| --- | --- | --- | --- |
| C-X-01 | Bio-Dashboard save persists a clinical snapshot | 077, 078, 079 | **REMOVE until approved** |
| C-X-02 | Auto-draft restores unconfirmed inputs | 077, 078, 079 | **REMOVE / explicit session-only** |
| C-X-03 | AI explainer can explain the user’s result | 077, 078, 079 | **REMOVE until typed findings + consent** |
| C-X-04 | Visual summary / what-if is a forecast | 077, 078, 079 | **REJECT for this cycle** |

## 5. Counts

| Tool | Claims inventoried | Approved | Target removed/reworded |
| --- | ---: | ---: | ---: |
| 077 | 7 | 0 | 7 |
| 078 | 7 | 0 | 7 |
| 079 | 8 | 0 | 8 |
| Cross-tool | 4 | 0 | 4 |
| **Total** | **26** | **0** | **26** |

No claim is approved for publication by this inventory.
