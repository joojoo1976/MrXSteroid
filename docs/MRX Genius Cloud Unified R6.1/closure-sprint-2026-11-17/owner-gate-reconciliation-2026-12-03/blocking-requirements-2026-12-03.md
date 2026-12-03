# Blocking Requirements — Tools 077, 078 and 079

**Baseline:** `e6d03c1917aa1ee988cc8ad1d7d455a57a2833cf`
**Status:** every requirement below is **OPEN** unless marked otherwise. None is satisfied by discovery, tests, typecheck or merge.

## 1. Governance and gate requirements

| ID | Requirement | Applies to | Evidence state | State |
| --- | --- | --- | --- | --- |
| GR-01 | Record a dated owner acceptance of **Batch 36** or a written decision to keep it blocked | B37 → B38 | None | **OPEN** |
| GR-02 | Record a dated owner acceptance of **Batch 37** with scope and open-defect list | B38 | None | **OPEN** |
| GR-03 | Record a scoped waiver naming Tools 077 and 078, if B36/B37 are not accepted | 077, 078 | None | **OPEN** |
| GR-04 | Record a dated owner decision on the **Batch 17** condition for Tool 079 | 079 | None | **OPEN** |
| GR-05 | Answer D-5 (descriptive-only or approved formula/source pack) for each tool | 077, 078, 079 | None | **OPEN** |
| GR-06 | Produce a per-batch implementation report | B36/B37/B38/B17/B18 | None for the relevant unit | **OPEN** |
| GR-07 | Produce a reviewable per-batch Preview | B36/B37/B38/B17/B18 | None | **OPEN** |
| GR-08 | Produce a per-batch open-defect list | B36/B37/B38/B17/B18 | None | **OPEN** |
| GR-09 | Complete B17 R6 contracts/pipelines for `tool-236-restaurant-macro-navigator` and `bodyfat` | B17 → B18 | Both absent | **OPEN** |
| GR-10 | Record explicit owner acceptance for B17 | B18 | None | **OPEN** |

## 2. Tool 077 — Nitric Oxide Optimizer

| ID | Requirement | Evidence of current state | State |
| --- | --- | --- | --- |
| R-077-01 | Remove the unsourced 0–100 “NO optimization score” and the four status bands, or replace them with an approved source and method | Engine lines 38–85; adapter 34–43; 0 approved sources | **OPEN** |
| R-077-02 | Remove arbitrary weights (baseline 25, nitrate +30/+20/+10, exercise +25/+15, citrulline +15, UVA +10, mouthwash −25) from published output | Engine lines 38–76 | **OPEN** |
| R-077-03 | Make the schema strict; reject unknown keys; replace `z.any()` result fields with precise types | Schema lines 23–37 | **OPEN** |
| R-077-04 | Emit a typed result/report, not raw `JSON.stringify` in the user UI | Component lines 124–133 | **OPEN** |
| R-077-05 | Remove localStorage auto-draft/save, or obtain explicit persistence approval with retention/deletion rules | Component lines 49–52, 66–72 | **OPEN** |
| R-077-06 | Remove the Bio-Dashboard write path, or obtain explicit database/RLS approval | Component lines 74–84; adapter 70–85 | **OPEN** |
| R-077-07 | Remove the fabricated `1970-01-01T00:00:00.000Z` AI timestamp | Component line 59 | **OPEN** |
| R-077-08 | Do not send raw result context to AI without a typed findings contract, consent and provider-failure behaviour | Component lines 57–62, 133 | **OPEN** |
| R-077-09 | Add an R6 contract and pipeline and a manifest/route integration path | Files absent; R6 exemption ends at Tool 076 | **OPEN** |
| R-077-10 | Add canonical route coverage and a reviewable Preview | Flat redirect + generic route only | **OPEN** |
| R-077-11 | Add strict-contract, boundary, privacy, persistence, route, i18n/RTL and AI-consent tests | Only two legacy numeric tests | **OPEN** |
| R-077-12 | Translate all status/band codes and remove English fragments from Arabic mode | 14 AR/14 EN keys; codes remain English | **OPEN** |

## 3. Tool 078 — Endothelial Health Manager

| ID | Requirement | Evidence of current state | State |
| --- | --- | --- | --- |
| R-078-01 | Remove the unsourced 0–100 endothelial dysfunction risk score and its four bands, or replace them with an approved source and method | Engine lines 34–91; adapter 34–43 | **OPEN** |
| R-078-02 | Resolve the **0–100 result versus 0–25 reference range** contradiction before any display | Adapter line 43; score output | **OPEN** |
| R-078-03 | Remove or source the SBP/glucose/CRP risk points and the +8 androgen-therapy adjustment | Engine lines 36–73 | **OPEN** |
| R-078-04 | Make the schema strict; reject unknown keys; replace `z.any()` result fields | Schema lines 24–38 | **OPEN** |
| R-078-05 | Emit a typed result/report, not raw JSON | Component lines 134–143 | **OPEN** |
| R-078-06 | Remove localStorage auto-draft/save or obtain explicit persistence approval | Component lines 50–53, 79–85 | **OPEN** |
| R-078-07 | Remove the Bio-Dashboard write path or obtain explicit database/RLS approval | Component lines 88–98 | **OPEN** |
| R-078-08 | Remove the fabricated 1970 AI timestamp | Component line 72 | **OPEN** |
| R-078-09 | Do not send raw result context to AI without a typed findings contract, consent and provider-failure behaviour | Component lines 70–75, 143 | **OPEN** |
| R-078-10 | Add an R6 contract and pipeline and a manifest/route integration path | Files absent; R6 exemption ends at Tool 076 | **OPEN** |
| R-078-11 | Add canonical route coverage and a reviewable Preview | Flat redirect + generic route only | **OPEN** |
| R-078-12 | Add strict-contract, boundary, privacy, persistence, route, i18n/RTL and AI-consent tests | Only two legacy numeric tests | **OPEN** |
| R-078-13 | Translate all status/band codes and remove English fragments from Arabic mode | 11 AR/11 EN keys; codes remain English | **OPEN** |
| R-078-14 | Record measurement context for optional fasting glucose and hs-CRP (units, assay, collection conditions) | Inputs have bounds only | **OPEN** |

## 4. Tool 079 — Fat Metabolism Calculator

| ID | Requirement | Evidence of current state | State |
| --- | --- | --- | --- |
| R-079-01 | Add an explicit age input or remove the age-dependent calculation; the engine hard-codes `maxHr = 220 - 28` | Engine line 39 | **OPEN** |
| R-079-02 | Remove the unsourced “Achten FatMax model” label and fixed 20–55 g/hr reference range | Adapter line 40, 43; no method/source pack | **OPEN** |
| R-079-03 | Remove the 0.1 g/hr and 0.01 RER precision unless inputs and method support it | Engine lines 91–93 | **OPEN** |
| R-079-04 | Remove or source the fixed substrate thresholds, multipliers and fasted correction | Engine lines 47–75 | **OPEN** |
| R-079-05 | Make the schema strict; reject unknown keys; replace `z.any()` result fields | Schema lines 26–40 | **OPEN** |
| R-079-06 | Emit a typed result/report, not raw JSON | Component lines 148 | **OPEN** |
| R-079-07 | Remove localStorage auto-draft/save or obtain explicit persistence approval | Component lines 49–52, 78–84 | **OPEN** |
| R-079-08 | Remove the Bio-Dashboard write path or obtain explicit database/RLS approval | Component lines 95–101 | **OPEN** |
| R-079-09 | Remove the fabricated 1970 AI timestamp | Component line 71 | **OPEN** |
| R-079-10 | Do not send raw result context to AI without a typed findings contract, consent and provider-failure behaviour | Component lines 69–74, 148 | **OPEN** |
| R-079-11 | Add an R6 contract and pipeline and a manifest/route integration path | Files absent; R6 exemption ends at Tool 076 | **OPEN** |
| R-079-12 | Add canonical route coverage and a reviewable Preview | Flat redirect + generic route only | **OPEN** |
| R-079-13 | Add strict-contract, boundary, privacy, persistence, route, i18n/RTL and AI-consent tests | Only two legacy numeric tests | **OPEN** |
| R-079-14 | Translate all zone/status codes and remove English fragments from Arabic mode | 13 AR/13 EN keys; codes remain English | **OPEN** |
| R-079-15 | Resolve B17’s missing R6 layers before any claim that B18 may open | 236 and bodyfat absent | **OPEN** |

## 5. Cross-tool evidence requirements

| ID | Requirement | State |
| --- | --- | --- |
| E-01 | E4 deployment/runtime evidence on the actual preview | **NOT ATTEMPTED** |
| E-02 | E5 independent validation of calculations and claims | **NOT ATTEMPTED** |
| E-03 | Owner preview and explicit acceptance | **MISSING** |
| E-04 | Browser matrix, console/network checks, EN/AR and RTL at 390/1440 | **MISSING for 077–079** |
| E-05 | Privacy/no-transfer audit for localStorage, Bio-Dashboard, AI and cross-tool handoff | **MISSING for 077–079** |
| E-06 | Independent verification that no unsupported score/band/rate survives in output | **MISSING** |

## 6. Requirement status

| Category | Total open |
| --- | ---: |
| Governance / gates | **10** |
| Tool 077 | **12** |
| Tool 078 | **14** |
| Tool 079 | **15** |
| Cross-tool evidence | **6** |
| **Total** | **57** |

None of these requirements is waived, deferred with approval, or satisfied by this phase.
