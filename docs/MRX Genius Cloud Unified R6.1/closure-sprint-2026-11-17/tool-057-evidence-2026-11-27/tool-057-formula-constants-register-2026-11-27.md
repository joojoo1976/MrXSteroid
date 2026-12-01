# Tool 057 — Formula and Constants Source Register

**Purpose:** every number the engine uses, where it comes from, and which test pins it. This register distinguishes **arithmetic verification (E3)** from **clinical/bibliographic approval (PENDING_D_C4)**.

## 1. Formula identity

| Field | Value |
| --- | --- |
| `formula_id` | `vermeulen-albumin-binding` |
| `constants_id` | `FREE_T_CONSTANTS_V1` |
| Engine export | `calculateFreeTestosterone(input)` |
| Closed-form helper | `freeTestosteroneClosedForm(T, S, A)` |
| Implementation file | `lib/tools/engines/tool-057-free-testosterone-manager.ts` |
| Schema file | `lib/tools/schemas/tool-057-free-testosterone-manager.ts` |

## 2. Constants

| # | Symbol | Value | Unit | Used by | Source | Verification |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `M` | 288.42 | g/mol | both conversions | testosterone molar mass (published) | arithmetic E3; bibliographic D-C4 |
| 2 | `k_alb` | 0.5217 | L/g | `N = k·A + 1` | Vermeulen 1999 equilibrium equation (`SRC-VERMEULEN-1999`) | **PENDING_D_C4** |
| 3 | `offset` | 1 | nmol/L | `N = k·A + 1` | same equation | **PENDING_D_C4** |
| 4 | `NG_DL_TO_NMOL_L` | `10/288.42 = 0.034671659…` | nmol/L per ng/dL | input conversion | derived from #1 | E3 |
| 5 | `NMOL_L_TO_PG_ML` | 288.42 | pg/mL per nmol/L | display conversion | derived from #1 | E3 |
| 6 | `ALBUMIN_G_DL_TO_G_L` | 10 | g/L per g/dL | albumin conversion | SI | E3 |

**No other numeric constant exists in the engine.** `FREE_T_DOMAIN` bounds are input-contract limits, not physiological thresholds; they are declared in the schema and repeated in the field contract.

## 3. Removed constants (kept only in the audit trail)

| Constant | Old value | Why removed |
| --- | --- | --- |
| `T_NG_DL_TO_NMOL` | 0.0347 | truncated; replaced by `10/288.42` |
| `NMOL_TO_PG_ML` | 288.4 | truncated; replaced by 288.42 |
| `ALBUMIN_MW_G_PER_MOL` | 66441 | albumin molar mass misused as a binding constant |
| `K_SHBG` | 1e9 L/mol | belonged to the linear approximation, not the equilibrium equation |
| `K_ALBUMIN` | 3.6e4 L/mol | same |
| band thresholds | 1.5 % / 2.5 % | unsourced clinical classification |
| SHBG context thresholds | 20 / 55 nmol/L | unsourced clinical context |
| reference range | 15–50 pg/mL | unsourced clinical range |
| confidence | 0.85 / 0.75 | invented certainty |

These are recorded in `TOOL_057_HISTORICAL_BANDS` and in the claim inventory (`TOOL_057_CLAIMS`, 8 suppressed claims) for audit only; the engine, schema, pipeline, UI and CSV cannot emit them.

## 4. Bibliographic references

| ID | Reference | Verification | Status |
| --- | --- | --- | --- |
| `SRC-VERMEULEN-1999` | Vermeulen A. *A critical evaluation of simple methods for the estimation of free testosterone in serum.* JCEM 1999;84(10):3666–3672. | not independently verified in this cycle; no DOI/PMID recorded | **PENDING_D_C4** |
| `SRC-HO-2006` | Ho CK et al. *Calculated free testosterone in men: comparison of four equations and diagnostic accuracy in the assessment of androgen deficiency.* Ann Clin Biochem 2006;43(Pt 6):455–463. | not independently verified in this cycle | **PENDING_D_C4** |

`TOOL_057_SOURCES` (approved pack) is **empty**. The UI displays both references with `PENDING_D_C4` and states that no approved source pack is attached.

## 5. Test pinning

| Assertion | Test |
| --- | --- |
| constants and both conversions | `pins the published constants and both unit conversions to one molar mass` |
| golden A | `matches independent hand calculations at the reference point` |
| golden B | `matches a second hand-calculated case at the low end` |
| naive ↔ stable equivalence (448 cases) | `is algebraically identical to the naive published numerator form` |
| bounds/refusal | `stays finite and ordered at both declared bounds`, `refuses a non-finite or out-of-domain value instead of guessing` |
| determinism/rounding | `is deterministic and returns an identical object on every call` |
| removed-model gap | `computes a higher value than the retired simplified model and explains the gap` |

## 6. Owner decision required

`PENDING_D_C4` cannot be closed by this cycle: it needs an approved bibliographic/clinical source pack and a named specialist sign-off. Until then the tool may show the estimate **as a calculated estimate only**, with no range, no classification and no treatment guidance.
