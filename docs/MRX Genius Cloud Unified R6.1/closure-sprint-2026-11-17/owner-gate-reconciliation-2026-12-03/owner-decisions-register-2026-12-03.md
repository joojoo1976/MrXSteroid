# Owner Decisions Register — D-1…D-5

**Baseline:** `e6d03c1917aa1ee988cc8ad1d7d455a57a2833cf`
**Captured:** 2026-12-03
**Status:** all five decisions are **UNANSWERED**. No option was selected, no scope was approved, and no tool was authorised.

The source request is `batch37-discovery-2026-12-03/owner-decision-request-2026-12-03.md`. This register changes no decision; it converts that request into auditable records.

## Register summary

| ID | Subject | Recorded decision | Owner | Date | Scope opened |
| --- | --- | --- | --- | --- | --- |
| D-1 | Batch 36 acceptance | **UNANSWERED** | product owner (no signature) | — | none |
| D-2 | Batch 37 acceptance | **UNANSWERED** | product owner (no signature) | — | none |
| D-3 | Scoped waivers for 077/078 | **UNANSWERED** | product owner (no signature) | — | none |
| D-4 | Tool 079 / Batch 17 condition | **UNANSWERED** | product owner (no signature) | — | none |
| D-5 | Formula authority for 077/078/079 | **UNANSWERED** | product owner (no signature) | — | none |

## D-1 — Batch 36 acceptance

**Question.** Does the owner record “Batch 36 accepted”, and if so with what accepted scope and date?

**Options as written.**

- `D-1a` — Record “Batch 36 accepted” with accepted scope and date (requires owner preview/acceptance of 071–073).
- `D-1b` — Decline; B36 stays `BLOCKED`, and B37 cannot open.
- `D-1c` — Defer with a dated review point.

**Recorded decision.** **UNANSWERED — no option selected.**
**Owner.** Product owner; no signature exists.
**Approval date.** None.
**Exact scope covered.** None.
**Tools/batches allowed to move.** None. A valid D-1a would open B37 only; it would not accept B37 or release any tool.
**Constraints not cancelled by any answer.** 071–073 still need per-tool evidence, a B36 implementation report, a reviewable Preview, an open-defect list and explicit owner acceptance. Tool 076’s waiver is not a Batch 36 acceptance. No clinical or release claim follows from D-1.
**Evidence of status.** `owner-decision-request-2026-12-03.md` §D-1; no signed decision record exists; no repository text records “Batch 36 accepted” other than as a prerequisite or as an explicit denial in Tool 076 evidence.

## D-2 — Batch 37 acceptance

**Question.** Does the owner accept Batch 37 (074, 075, 076) as a unit, unconditionally or conditionally?

**Options as written.**

- `D-2a` — Accept B37 after reviewing the three per-tool packages; record scope and date.
- `D-2b` — Accept B37 conditionally, listing defects that must close before B38.
- `D-2c` — Decline; B37 stays `BLOCKED`.

**Recorded decision.** **UNANSWERED — no option selected.**
**Owner.** Product owner; no signature exists.
**Approval date.** None.
**Exact scope covered.** None.
**Tools/batches allowed to move.** None. A valid D-2a would open B38 (077, 078, 080); it would not authorise 077/078 implementation without D-5 and would not release any tool.
**Constraints not cancelled by any answer.** B36 must be accepted first. 074/075 remain E3-local and `NOT RELEASED`; 076 remains under a scoped waiver and `NOT RELEASED`. A B37 implementation report, Preview, open-defect list and explicit owner acceptance are still required. Silence and PR #20 are not acceptance.
**Evidence of status.** `owner-decision-request-2026-12-03.md` §D-2; `batch37-acceptance-requirements-2026-12-03.md`; no signed decision record exists.

## D-3 — Scoped waivers for Tools 077 and 078

**Question.** If B36/B37 are not both accepted, will the owner grant independent scoped waivers naming Tools 077 and 078?

**Options as written.**

- `D-3a` — Grant scoped waivers naming `tool-077-nitric-oxide-optimizer` and `tool-078-endothelial-health-manager`, with scope, permitted files, evidence standard and date.
- `D-3b` — Grant a waiver for one tool only (state which).
- `D-3c` — Decline; both stay blocked.

**Recorded decision.** **UNANSWERED — no option selected.**
**Owner.** Product owner; no signature exists.
**Approval date.** None.
**Exact scope covered.** None.
**Tools/batches allowed to move.** None. A valid D-3a would allow a limited implementation cycle for the two named tools only, not a batch acceptance, not release, and not Tool 079/080.
**Constraints not cancelled by any answer.** The 077/078 score, status bands and reference ranges are unsupported; the waiver must authorise their removal or replacement, not their preservation. Bio-Dashboard save, auto-draft and AI-transfer must be removed or explicitly authorised. Tool 078’s 0–100 result versus 0–25 reference range must be resolved. D-5 must be answered before the engine contract is fixed.
**Evidence of status.** `owner-decision-request-2026-12-03.md` §D-3; no waiver naming 077 or 078 exists.

## D-4 — Tool 079 and the Batch 17 condition

**Question.** How will the owner handle Tool 079 while Batch 17 is neither accepted nor technically complete?

**Options as written.**

- `D-4a` — Complete B17 first (236 and bodyfat need R6 contracts/pipelines, and B17 itself needs acceptance), then start B18.
- `D-4b` — Grant a scoped waiver naming `tool-079-fat-metabolism-calculator`, recording that Batch 17 remains incomplete.
- `D-4c` — Defer Tool 079 until B17 is accepted.

**Recorded decision.** **UNANSWERED — no option selected.**
**Owner.** Product owner; no signature exists.
**Approval date.** None.
**Exact scope covered.** None.
**Tools/batches allowed to move.** None. A valid D-4b would allow a limited 079 implementation cycle only; it would not accept Batch 17 or open Batch 18.
**Constraints not cancelled by any answer.** `tool-236-restaurant-macro-navigator` and `bodyfat` still lack R6 contracts/pipelines. Tool 079’s hard-coded age 28, unsourced 20–55 g/hr range, 0.1 g/hr precision, localStorage draft, Bio-Dashboard write and 1970 AI timestamp remain defects. D-5 must be answered before the engine contract is fixed.
**Evidence of status.** `owner-decision-request-2026-12-03.md` §D-4; `tool-079-r0-discovery-2026-12-03.md`; no waiver naming 079 exists; no Batch 17 acceptance record exists.

## D-5 — Formula authority for Tools 077, 078 and 079

**Question.** For each tool, is the product descriptive-only, or will the owner provide an approved formula/source pack?

**Options as written.**

- `D-5a` — Descriptive-only: remove the derived score/rate, emit plain observations and explicit NOT_AVAILABLE panels (the standard used for Tools 071–076).
- `D-5b` — Provide an approved formula/source pack with method, units, population and date, plus independent verification.

**Recorded decision.** **UNANSWERED — no option selected.**
**Owner.** Product owner; no signature exists.
**Approval date.** None.
**Exact scope covered.** None.
**Tools/batches allowed to move.** None. This decision fixes the engine contract but does not open any batch gate by itself.
**Constraints not cancelled by any answer.** No score, band, rate, reference range, confidence or clinical interpretation may be published without a sourced method and independent verification. For the descriptive path, the legacy outputs must be removed and replaced with observations plus `NOT_AVAILABLE`; for the sourced path, the source pack and independent verification must exist before implementation.
**Evidence of status.** `owner-decision-request-2026-12-03.md` §D-5; `claims-suppression-2026-12-03.md`; no formula/source pack exists for any of the three tools.

## Cross-cutting rule

No silence, merged PR, passing test, successful typecheck or documentation update is acceptance. A decision exists only when the owner records the selected option, scope, date and constraints. None of those conditions is met.
