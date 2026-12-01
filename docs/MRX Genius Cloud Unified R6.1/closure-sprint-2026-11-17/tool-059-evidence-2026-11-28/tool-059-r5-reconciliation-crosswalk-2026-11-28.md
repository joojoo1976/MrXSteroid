# Tool 059 — R5 Reconciliation and R6.1 Crosswalk

- **Source dossier:** `docs/MrXSteroid_Genius_Intelligence_V4.0/R5_255_TOOL_DOSSIERS/R5_255_TOOL_DOSSIERS_HORMONAL_HEALTH.md` lines 655–700
- **Dossier status at R5:** PARTIAL
- **Formula status at R5:** NOT RUN
- **Reconciliation date:** 2026-11-28
- **Identity:** unchanged (`mrx.tool.059-androgen-receptor-optimizer`, v1.0.0, hormonal-health, free, order 750)

## 1. Reconciliation principle

The R5 dossier describes the legacy output as `score, recommendations`. That
output is not reconcilable with the safety standard because no approved source
defines a receptor score from these four inputs. R6.1 therefore does not
“complete” the score. It retires the score and documents the smallest
defensible descriptive capability.

`NOT_AVAILABLE` is used for receptor activity and clinical assessment.
`NOT_APPLICABLE` is used only for features that cannot exist without the
retired score. The two are not interchangeable.

## 2. Original → R6.1 field crosswalk

| Legacy field | R6.1 field | Status | Reason |
|---|---|---|---|
| `training_days_per_week` | `training_days_per_week` | KEPT | Echoed exactly; bounds [0,7]. |
| `sleep_hours` | `sleep_hours` | KEPT | Echoed exactly; bounds [0,14]; drives one arithmetic subtraction. |
| `weeks_since_last_break` | `weeks_since_last_break` | KEPT | Echoed exactly; bounds [0,104]; no receptor inference. |
| `current_cycle_week` | `current_cycle_week` | KEPT | Echoed exactly; bounds [0,52]; no receptor inference. |
| `score` 0–100 | — | RETIRED | Unsupported receptor construct; removed from schema, engine, UI and export. |
| `band` | — | RETIRED | Depended on the score; no approved thresholds. |
| `recommendations` | — | RETIRED | Would convert description into therapy/cycle advice. |
| — | `sleep_debt_hours_per_week` | ADDED | `max(0, 49 − sleep_hours×7)`; arithmetic only. |
| — | `receptor_activity` | ADDED AS `NOT_AVAILABLE` | Reason `UNMEASURABLE_RECEPTOR_SENSITIVITY`. |
| — | `clinical_assessment` | ADDED AS `NOT_AVAILABLE` | Reason `PENDING_D_C4_D_CLIN`. |
| — | `reference_range` | ADDED AS `null` | No approved range. |
| — | `claims_suppressed: 7` | ADDED | Makes suppression auditable. |
| — | `formula_id`, `constants_id` | ADDED | Versioned descriptive contract. |

## 3. Ten R5 proposals — disposition

| ID | R5 proposal | Original state | R6.1 disposition | Evidence / reason |
|---|---|---|---|---|
| P1 | Formula evidence copilot (source-backed score) | NOT IMPLEMENTED | **REJECTED for score; REPLACED by descriptive arithmetic** | No approved receptor source exists. A sourced score would still require a validated receptor model, which the four self-reports cannot supply. The only formula is documented arithmetic with an E1 definition. |
| P2 | Boundary and unit coach | NOT IMPLEMENTED | **IMPLEMENTED (validation only)** | Strict bounds [0,7], [0,14], [0,104], [0,52]; localized errors; min/max/NaN/Infinity/extra-key tests; no result while invalid. |
| P3 | Result narrative from typed result | PARTIAL | **IMPLEMENTED** | `ReceptorContextDescriptiveResultSchema`; typed envelope; every displayed number traces to an input or the one subtraction. |
| P4 | What-if scenario for training days | NOT IMPLEMENTED | **PARTIAL — sleep scenario only** | Training days do not enter any approved calculation; varying them would produce no honest delta. The sleep scenario recomputes the same arithmetic and is labelled “not a forecast.” Training-day what-if is `NOT_APPLICABLE` without a formula. |
| P5 | Current-status panel from score | NOT IMPLEMENTED | **REJECTED** | Requires a validated reference range/goal. No range exists; status is `NOT_AVAILABLE`. |
| P6 | Measurement-aware layer | PARTIAL | **NOT_APPLICABLE** | All units are count/time (days/week, h/night, weeks). There is no metric/imperial conversion; inventing one would mislabel values. Metric display is explicit. |
| P7 | Bilingual/RTL result contract | PARTIAL | **IMPLEMENTED** | 106 EN / 106 AR keys; RTL `dir`; localized labels, help, errors, states, boxes and CSV; Arabic tool name and disclaimer tested. |
| P8 | Visual summary | NOT IMPLEMENTED | **REJECTED as chart; replaced by tables** | A chart of a non-measured receptor value would imply causality/measurement. Values are shown in accessible definition tables. |
| P9 | Grounded AI explanation of score | NOT IMPLEMENTED | **REJECTED** | No score exists; AI would have no typed receptor finding. D-CLIN and W18 prohibit inventing one. No provider call, consent flow or AI context is added. |
| P10 | Cross-tool handoff to 058 | NOT IMPLEMENTED | **IMPLEMENTED as manual route links only** | Links to 058 and 060; no prefill, no transfer, no shared storage. A test asserts manual re-entry and route presence. |

## 4. R5 gaps — closure status

| R5 gap | R6.1 status | Evidence |
|---|---|---|
| Formula NOT RUN | **CLOSED for the descriptive formula; receptor formula retired** | Engine tests: 7 h → 0 debt, 5 h → 14, >7 h → 0, fractional case, determinism. |
| Raw JSON primary output | **CLOSED** | Typed result, labelled primary value, 12-box surface. |
| No what-if | **PARTIAL** | Sleep-only scenario; training-day scenario not applicable. |
| No typed AI findings | **CLOSED by removal** | AI explainer and AI context removed; no unsupported findings. |
| Non-strict schema | **CLOSED** | Input and result schemas are `.strict()`; extra-key rejection tested. |
| No ARIA / no `<main>` | **CLOSED** | `<main>`, labelled sections, `aria-invalid`, `aria-describedby`, `role="alert"`, labelled boxes. |
| No GENIUS-12 | **CLOSED** | 12 boxes, CORE-5 = [2,3,7,9,12]. |
| No persistence decision | **CLOSED by prohibition** | No localStorage, draft, dashboard or snapshot code. |

## 5. What R6.1 does not claim

- It does not validate receptor sensitivity or activity.
- It does not establish a clinical sleep requirement; 7 h/night is an explicit
  arithmetic reference, not a prescribed target.
- It does not close D-C4 or D-CLIN. Those remain owner/specialist gates.
- It does not promote E3-local evidence to E4 or release.

## 6. Reconciliation conclusion

The legacy contract and the R6.1 contract are not numerically continuous. That
is deliberate: the legacy number had no valid source. The reconciliation is
therefore a **claim retirement plus descriptive replacement**, recorded so that
no reader can mistake the new arithmetic for the old receptor score.
