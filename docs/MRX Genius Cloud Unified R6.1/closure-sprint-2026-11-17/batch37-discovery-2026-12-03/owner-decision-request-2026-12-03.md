# Owner Decision Request — Tool 076 / Tools 077–078 / Tool 079

**Baseline:** `dcc58096ce64c4315efcd080d23e76012bfa4d95`
**Raised:** 2026-12-03
**Decision owner:** product owner
**Status of this document:** a request. It records no decision, grants nothing and changes no tool status.

## 1. Decisions requested

### D-1 — Batch 36 acceptance (opens B37)

B36 is 071 Antioxidant Manager, 072 Systemic Inflammation Calculator, 073 Immune System Optimizer. The R5 plan gates B37 on “Batch 36 accepted”. No acceptance is recorded. Tool 076 was implemented under scoped waiver `D-BATCH36-TOOL076-SCOPED-WAIVER-2026-12-03`, which is **not** a Batch 36 acceptance.

Options:

- **D-1a** Record “Batch 36 accepted” with accepted scope and date (requires the owner preview/acceptance of 071–073).
- **D-1b** Decline; B36 stays `BLOCKED`, and B37 cannot open.
- **D-1c** Defer with a dated review point.

Tool 074 and 075 evidence packages: `tool-074-evidence-2026-12-03/`, `tool-075-evidence-2026-12-03/`. Tool 076: `tool-076-implementation-evidence-2026-12-03/`. None is modified by this cycle.

### D-2 — Batch 37 acceptance (opens B38)

B37 is 074 Blood Pressure Tracker, 075 Arterial Health Manager, 076 Blood Viscosity Calculator. B38 (077, 078, 080) requires “Batch 37 accepted”. Currently missing: a B37 implementation report as a unit, a reviewable Preview, an open-defect list and explicit owner acceptance.

Options:

- **D-2a** Accept B37 after reviewing the three per-tool packages; record scope and date.
- **D-2b** Accept B37 conditionally, listing defects that must close before B38.
- **D-2c** Decline; B37 stays `BLOCKED`.

### D-3 — Scoped waivers for Tools 077 and 078

If D-1 and D-2 are not both granted, Tools 077 and 078 remain blocked two gates back. The 076 precedent allows an independent scoped waiver per tool.

Options:

- **D-3a** Grant scoped waivers naming `tool-077-nitric-oxide-optimizer` and `tool-078-endothelial-health-manager`, with scope, permitted files, evidence standard and date.
- **D-3b** Grant a waiver for one tool only (state which).
- **D-3c** Decline; both stay blocked.

**Before any D-3 approval, the owner should record the scope decisions these tools cannot meet descriptively:**

1. The legacy 0–100 “score” and status bands are unsupported; approval must authorise their removal, not their preservation.
2. The existing Bio-Dashboard save, auto-draft and AI-context paths must be removed or explicitly authorised. The current default is removal.
3. The 078 reference range (0–25) contradicts its 0–100 result and must be retired or replaced with an approved source.

### D-4 — Tool 079 and the Batch 17 condition

Tool 079 sits in B18, gated on “Batch 17 accepted”. B17 is **not accepted and not technically complete**: only `tool-014-water-retention` has an R6 contract and pipeline; `bodyfat` and `tool-236-restaurant-macro-navigator` do not.

Options:

- **D-4a** Complete B17 first (236 and bodyfat need R6 contracts/pipelines, and B17 itself needs acceptance), then start B18.
- **D-4b** Grant a scoped waiver naming `tool-079-fat-metabolism-calculator`, recording that Batch 17 remains incomplete.
- **D-4c** Defer Tool 079 until B17 is accepted.

### D-5 — Formula authority for 077, 078, 079

All three tools publish derived numbers from arbitrary constants (077 score weights; 078 risk points and a contradictory reference range; 079 a fixed substrate model with a hard-coded age of 28). None has a source pack. The owner must choose one policy per tool:

- **D-5a** Descriptive-only: remove the derived score/rate, emit plain observations and explicit NOT_AVAILABLE panels (the standard used for Tools 071–076).
- **D-5b** Provide an approved formula/source pack with method, units, population and date, plus independent verification.

No implementation should start on 077/078/079 before D-5 is answered, because the answer determines the engine contract.

## 2. Decisions this document does **not** make

- It does not accept Batch 36, Batch 37 or Batch 17.
- It does not mark any tool RELEASED, PASS, PENDING or ACCEPTED.
- It does not modify any Tool 076 evidence package.
- It does not authorise an edit to any of Tools 077, 078 or 079.

## 3. What the pipeline will do after each answer

| Answer | Immediate effect |
| --- | --- |
| D-1a or D-3a | A scoped implementation cycle for 077/078 can be planned: R0 already captured, R5 dispositions recorded, scope limited to the named tools |
| D-2a | B38 opens formally; 080 also becomes eligible |
| D-4b | A 079 cycle can start with the Batch 17 incompleteness recorded as an accepted risk |
| D-5a / D-5b | Fixes the engine contract for the applicable tool; D-5a is the default expectation for the descriptive standard |
| Decline / defer | Status stays `BLOCKED`; work continues on other ready scope only |

## 4. Where the supporting evidence is

- `batch37-acceptance-requirements-2026-12-03.md` — gate table, criteria mapping, dependency chains.
- `tool-077-r0-crosswalk-2026-12-03.md`, `tool-078-r0-crosswalk-2026-12-03.md`, `tool-079-r0-discovery-2026-12-03.md` — per-tool R0.
- `tool-077-r5-crosswalk-2026-12-03.md`, `tool-078-r5-crosswalk-2026-12-03.md` — proposal dispositions.
- `executable-tools-scan-2026-12-03.md` — what can progress without these decisions.
- `artifacts/` — hashes, source copies, gate analysis and raw logs.
