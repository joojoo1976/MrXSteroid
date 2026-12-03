# Batch 37 — Acceptance Requirement and Blocking Dependencies

**Baseline:** `dcc58096ce64c4315efcd080d23e76012bfa4d95`
**Captured:** 2026-12-03 (read-only)

## 1. What the plan actually requires

Source: `docs/MrXSteroid_Genius_Intelligence_V4.0/R5_255_TOOL_EXECUTION_PLAN.md`.

| Batch | Tools (plan lines 86–89, 67–68) | Requirement column | State |
| --- | --- | --- | --- |
| B36 | 071 Antioxidant Manager, 072 Systemic Inflammation Calculator, 073 Immune System Optimizer | Batch 35 accepted | **BLOCKED** |
| B37 | 074 Blood Pressure Tracker, 075 Arterial Health Manager, 076 Blood Viscosity Calculator | **Batch 36 accepted** | **BLOCKED** |
| B38 | 077 Nitric Oxide Optimizer, 078 Endothelial Health Manager, 080 Mitochondrial Optimizer | **Batch 37 accepted** | **BLOCKED** |
| B17 | 236 Restaurant Menu Label Calculator, bodyfat FFMI & Body Fat Analyzer, 014 Water Retention Assessor | Batch 16 accepted | **BLOCKED / incomplete** |
| B18 | **079 Fat Metabolism Calculator**, 238 Fiber-Type Observation Log, cycle Cycle Architect | **Batch 17 accepted** | **BLOCKED** |

**Batch 37 acceptance requirement (what must exist for B37 to be accepted):**

1. Tools 074, 075 and 076 each have closed implementation evidence at E3-local with an atomic ledger.
2. A per-batch implementation report exists for B37.
3. A reviewable Preview exists for B37.
4. An explicit open-defect list exists for B37.
5. The owner records **explicit acceptance** of B37.

Elements 1, 3 and 5 are outstanding. 074 and 075 have per-tool implementation packages (E3-local, `NOT RELEASED`), and 076 is merged under a scoped waiver. Element 1 can therefore be satisfied on review of the existing packages, but **elements 3 and 5 require the owner** and no code change can substitute for them.

## 2. Batch acceptance criteria (master prompt lines 1319–1385)

| # | Criterion | Applies to B37 |
| --- | --- | --- |
| 1 | Maximum three tools per batch | Satisfied (074, 075, 076) |
| 2 | Tools named by name and ID | Satisfied |
| 3 | No tool outside the scope is changed | Applies to every implementation cycle |
| 4 | Independent tests per tool | Satisfied per-tool at E3-local |
| 5 | Per-batch implementation report | **Required — not produced for B37 as a unit** |
| 6 | Reviewable Preview per batch | **Required — owner action** |
| 7 | Open-defect list per batch | **Required — not produced for B37 as a unit** |
| 8 | “Do not start the next batch before owner acceptance of the previous batch” | **This is the blocking rule** |
| 9–11 | Final acceptance items, including owner preview (10) and explicit owner acceptance (11) | **Owner action** |

## 3. Dependency chain for Tools 077 and 078

```
Batch 35 accepted  ──>  B36 (071, 072, 073)  ──>  "Batch 36 accepted"
                                                        │
                                                        ▼
                                               B37 (074, 075, 076)
                                                        │
                                                        ▼
                                               "Batch 37 accepted"
                                                        │
                                                        ▼
                                               B38 (077, 078, 080)  <── Tools 077 / 078
```

Observed facts at baseline:

- Tool 076 is implemented and merged (PR #19, merge `dcc58096`) under **`D-BATCH36-TOOL076-SCOPED-WAIVER-2026-12-03`**.
- That waiver is a **sequencing waiver for one tool**. It explicitly is not a Batch 36 acceptance (the same prior-art shape recorded for Tool 072).
- No document records “Batch 36 accepted”. B37 therefore has no opened gate.
- 074 and 075 remain at E3-local and `NOT RELEASED`; 076 is `NOT RELEASED`.
- B38 cannot open until B37 is accepted, so **Tools 077 and 078 are blocked two gates back**, not one.

## 4. Dependency chain for Tool 079

```
Batch 16 accepted  ──>  B17 (236, bodyfat, 014)  ──>  "Batch 17 accepted"
                                                          │
                                                          ▼
                                                 B18 (079, 238, cycle)  <── Tool 079
```

Observed facts at baseline:

- No Batch 17 acceptance or waiver exists.
- B17 is not technically complete: only `tool-014-water-retention` has an R6 contract and pipeline; `bodyfat` and `tool-236-restaurant-macro-navigator` have none.
- Therefore B18 is blocked at a prerequisite that cannot be closed by working on Tool 079 alone.

## 5. Why no status was changed in this cycle

- Changing `BLOCKED` to `PENDING` or `PASS` requires evidence that a gate is satisfied. No such evidence exists for B36, B37, B17 or B18.
- Accepting a batch is an owner act, not an automated one. The pipeline cannot self-close it.
- Tool 079’s prerequisite is a batch in which two of three tools are incomplete; presenting it as “next in queue” would be a false status.

## 6. What can legitimately move next

| Option | Effect | Requires |
| --- | --- | --- |
| **A. Owner accepts Batch 36** | Opens B37 | Owner preview/acceptance of 071–073 |
| **B. Owner accepts Batch 37** | Opens B38 for 077/078/080 | B37 implementation report, Preview, open-defect list, owner acceptance |
| **C. Owner grants scoped waivers naming 077 and 078** | Unblocks each tool independently of B36/B37, exactly as 076 was handled | Owner decision text naming tool, scope and date |
| **D. Owner grants a scoped waiver naming 079** | Unblocks 079 independently of B17/B18 | Owner decision text naming tool, scope and date; Batch 17 incompleteness recorded |
| **E. Nothing changes** | 077, 078 and 079 stay blocked; the pipeline continues on other ready work only | — |

The decision request is `owner-decision-request-2026-12-03.md`. No option is preselected there.

## 7. Machine-readable summary

`artifacts/batch37-gate-analysis.json` records the batch table, the blocking edges and the per-tool evidence state used above.
