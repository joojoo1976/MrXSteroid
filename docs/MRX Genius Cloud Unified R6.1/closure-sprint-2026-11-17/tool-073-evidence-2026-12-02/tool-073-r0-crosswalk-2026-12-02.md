# Tool 073 — R0 Baseline and Reconciliation (2026-12-02)

Mode: read-only discovery during the Tool 072 cycle, then R0 for the Tool 073 cycle. No Tool 073 source file was modified before this R0 was written.

| Field | Value |
|---|---|
| Tool ID | `mrx.tool.073-immune-system-optimizer` |
| Slug | `tool-073-immune-system-optimizer` |
| Category | `medical-monitoring` |
| Canonical EN route | `/smarttools/medical-monitoring/tool-073-immune-system-optimizer` |
| AR route | `/ar/smarttools/medical-monitoring/tool-073-immune-system-optimizer` |
| Legacy route | `/smarttools/tool-073-immune-system-optimizer` → 308 redirect |
| Next tool | `tool-074-blood-pressure-tracker` |
| Baseline commit | `e17e03c412020d8e8f1103029e22f46d81d573c3` |
| Branch | `feat/tool-073-immune-system-optimizer` |
| Evidence pack | `tool-073-evidence-2026-12-02` |

## Baseline source

| File | Bytes | SHA-256 |
|---|---:|---|
| `components/tools/tool-073-immune-system-optimizer.tsx` | 11126 | `BD281E8F50E9DECE7B779E9D8757BBE99F1D0645E57F1F20AF3D7AD9D9701335` |
| `lib/tools/engines/tool-073-immune-system-optimizer.ts` | 3262 | `2D1F113CE77AD6FC601E4B2F21D92BAED39CF11D15CB47F28D81C4DD668EA445` |
| `lib/tools/engines/tool-073-immune-system-optimizer.test.ts` | 2046 | `3B035CDD3B8DEA5FC36885E1CAF5AA7F0B817B0DAC0BF744A439DB43054657F6` |
| `lib/tools/schemas/tool-073-immune-system-optimizer.ts` | 1256 | `879107C3B5D3D9AEA67B06C9F5A4C261EB188288F7A790B6039226206B1CDA46` |
| `lib/tools/adapters/tool-073-immune-system-optimizer.ts` | 3172 | `EC7B52B00731EA9557AF7E0926A60A84EDDAEE7FE5CDC75B372BDA9C74BF8184` |
| `i18n/tool-073-immune-system-optimizer.json` | 2030 | `9F36ACFBB69B4BDA9373AFF6C11F9DAB0A1E80397DC217A15B2AD946F5B7B9A6` |
| `app/smarttools/tool-073-immune-system-optimizer/page.tsx` | 375 | `EAE857EA7CF56DBA0DDE60713614C4B56E74A2CC6D4F7243814D2F0CAFD33097` |

Byte copies of the baseline files are stored under `artifacts/tool-073-r0-source/`.

## What the legacy implementation actually does

The legacy engine (`optimizeImmuneSystem`) starts every calculation at a hidden baseline of 20 points and then adds or subtracts fixed weights:

| Legacy rule | Weight | Source in the code |
|---|---:|---|
| Baseline (always applied) | +20 | `let score = 20` |
| 25(OH)D 40–70 ng/mL | +30 | hard-coded window |
| 25(OH)D ≥ 30 ng/mL | +18 | hard-coded |
| 25(OH)D < 30 ng/mL | +5 plus deficiency warning | hard-coded |
| 25(OH)D not tested | **+15 neutral assumption** | hard-coded stand-in value |
| Sleep ≥ 7.5 h | +25 | hard-coded |
| Sleep 6.5–7.4 h | +15 | hard-coded |
| Sleep < 6.5 h | +5 plus NK-cell warning | hard-coded |
| Training light-moderate | +15 | hard-coded |
| Training hard | +10 | hard-coded |
| Training extreme overreaching | −10 plus immunosuppression warning | hard-coded |
| Takes zinc and vitamin C | +15 | hard-coded |
| Recurrent upper respiratory infections | −15 plus warning | hard-coded |
| Clamp | 0–100 | `Math.max(0, Math.min(100, score))` |

Bands: `< 45` → `compromised-immunity`, `< 75` → `moderate-resilience`, otherwise `robust-resilience`.

Three engine tests assert exactly these arithmetic identities, including `20 + 15 + 15 + 15 + 15 = 80` for an **untested** vitamin D level. The test named “handles untested vitamin D gracefully with neutral defaults” documents the untested-to-score conversion rather than questioning it.

## Findings

### F1 — The 0–100 score is an implementation constant, not a validated instrument

No citation, population, assay, unit, study or version is attached to any weight. The audit record (`TOOL-073-R6.1-FORENSIC-AUDIT.md`) lists formula status as `NOT_VERIFIED` and `Formula status: NOT RUN`. Nothing in the repository establishes that a weighted sum of sleep, vitamin D, training strain, supplementation and infection history measures immune resilience on a 0–100 scale.

### F2 — The score is not interpretable as immunity

`compromised-immunity`, `moderate-resilience` and `robust-resilience` are labels about a person’s immune competence. A self-reported questionnaire cannot establish immunocompromise or immune robustness. Tier labels of this kind are clinical conclusions, not descriptive outputs.

### F3 — Untested vitamin D is converted into a favourable score contribution

The absent measurement silently becomes `+15` (the largest positive vitamin D weight after the optimal window), so a person who has never been tested receives a **higher** score than a person tested at 18 ng/mL (+5). Missing data is therefore rewarded and masquerades as evidence. This is exactly the Empty → Zero / default-invention failure the owner has prohibited, in its more dangerous form: Empty → Favourable.

### F4 — Supplement intake is scored as immune capacity

`takes_zinc_vitamin_c` adds a flat +15 without dose, duration, formulation, adherence or indication. Taking a supplement is a behaviour, not a measured immune status.

### F5 — Infection history is scored as evidence of immune failure

`recurrent_upper_respiratory_infections` subtracts 15 points and emits “frequent infections signal underlying immunological stress”. Self-reported colds over six months cannot establish an immunological defect.

### F6 — Training strain is scored as immunosuppression

“Extreme overreaching creates transient immunosuppressive window” and “implement deload to prevent immune crash” are training prescriptions derived from a self-reported category, not from measured immune function.

### F7 — Confidence and reference range are fabricated

The adapter sets `confidence = 0.8` (manual) or `0.7`, derives `dataQuality` from that number, and declares a reference range of `0..100 score` sourced from “physiological immune resilience index” — a name for the tool’s own output, i.e. the tool is its own reference. `deriveDataQuality(0.8)` produces a quality label with no measurement basis.

### F8 — UI defaults pre-fill a favourable result

The component initialises `vitamin_d_ng_ml: 45`, `sleep_hours_average: 7.5`, `training_strain_level: hard`, `recurrent_upper_respiratory_infections: false`, `takes_zinc_vitamin_c: true`. A visitor who enters nothing sees a non-empty score, not an empty state. There is no `EMPTY` state at all: every field has a value from the first render.

### F9 — Hidden persistence and AI context

The component auto-saves a draft after a debounce (`saveDraft`), restores it on mount (`loadDraft`), builds an AI context object (`buildAiContext`) with a fixed pseudo-timestamp `1970-01-01T00:00:00.000Z`, and offers a “Save to Bio-Dashboard” action calling `commitDashboardSnapshot`. Health values are therefore persisted without explicit consent and a fake timestamp is attached.

### F10 — Contract and validation gaps

`ImmuneSystemOutputSchema` uses `z.any()` for `keyFindings`, `provenance` and `seoLinks`; the input schema is not `.strict()`; `warnings` and `targeted_priorities` are raw snake_case machine codes rendered directly to users; there is no pipeline module, no result-state model, no GENIUS-12, no CORE-5, no CSV export, no reference to the `ar`/`en` locale contract and no negative or privacy tests.

### F11 — i18n is 14 keys per locale

Fourteen EN and fourteen AR keys exist. There are no state strings, no validation messages, no help text, no unit labels and no GENIUS strings. Warning and priority codes are not translated at all.

## Historical records reconciliation

| Source | Recorded state | What it means here |
|---|---|---|
| `MRX_255_RECORD_ONLY_TOOL_CLASSIFICATION.md` line 45 | Tool **202** (`tool-202-immune-system-optimizer`) classified **D** — “No immune optimization or medical advice” | **D** is a scope decision: this tool family must not issue immune optimisation or medical advice. It is consistent with a descriptive record and is **not** overridden. |
| `R5_255_TOOL_EXECUTION_PLAN.md` line 86 | **B36** groups tools 071–073, status `BLOCKED` until “Batch 35 accepted” | Batch 35 closed when Tool 071 was accepted on `main` (`1c48fe57`). The **sequencing** blocker is therefore spent. This does not accept Tool 073. |
| `R5_255_TOOL_DOSSIERS_MEDICAL_MONITORING.md` §073 | `PARTIAL`, formula status `NOT RUN`, schema not strict, no pipeline, AI explainer has no result context | Confirms the defects above from an independent read-only pass. |
| `TOOL-073-R6.1-FORENSIC-AUDIT.md` | `PARTIAL`; implementation 0 requirement-level E3+ rows; GENIUS-12 `NOT_IMPLEMENTED`; pipeline `NOT_FOUND` | Baseline for this cycle’s ledger. |
| `SMARTTOOLS_252_IDENTITY_RECONCILIATION_AUDIT.md` | Tool 202 vs Tool 073 identity conflict | The published identity is `mrx.tool.073-immune-system-optimizer`; Tool 202 is a separate record-only entry. Identity is taken from `lib/tools/registry.ts`, unchanged. |

**No silent resolution:** each historical statement is recorded above with its own wording and scope. The newer Tool 073 directive controls implementation scope; the older **D** classification constrains it (no immune optimisation advice) rather than contradicting it. The B36 `BLOCKED` status was cleared only as a **sequencing precondition**, and that clearance is documented rather than assumed.

## Source and unit review

| Input | Legacy treatment | Unit | What is actually known |
|---|---|---|---|
| `vitamin_d_ng_ml` | +30/+18/+5, or **+15 when absent** | ng/mL of serum 25(OH)D | A laboratory measurement. No assay, laboratory, reference interval, population or decision threshold is approved in this repository. Untested is **unknown**, not favourable. |
| `sleep_hours_average` | +25/+15/+5 | hours per night | Self-reported habit. Not an immune measurement. |
| `training_strain_level` | +15/+10/−10 | none (self-selected category) | Self-report. “Overreaching” is not defined or measured here. |
| `recurrent_upper_respiratory_infections` | −15 | yes/no | Self-report over an unspecified recall window. No microbiology, no frequency definition. |
| `takes_zinc_vitamin_c` | +15 | yes/no | Behaviour report. Dose, duration and adherence are absent. |

None of these five entries is a direct measurement of immune function. No approved model links them to an immunity outcome for an individual.

## Decision

The existing `0–100 immune_resilience_score` is **not** carried forward, and no coefficient, boundary or band is adjusted to produce a replacement score. As with Tool 072, the defensible implementation under the existing requirements is a **descriptive record**: echo every entered value exactly, and return explicit `NOT_AVAILABLE` for every clinical interpretation.

Per the owner’s directive the result must carry:

- `clinical_assessment = NOT_AVAILABLE`
- `reference_range = null`
- `confidence = null`
- `dataQuality = not_assessed`

and every suppressed claim must be documented at E0 in this pack.

## Crosswalk of the ten R5 proposals (P1–P10)

| ID | Proposal | Verdict | Reason |
|---|---|---|---|
| P1 | Formula evidence copilot producing `immune_resilience_score` | **REJECTED** | No approved source pack (D-C4). Producing a score from an unapproved formula is the failure being corrected. |
| P2 | Boundary and unit coach for `vitamin_d_ng_ml` | **PARTIAL** | Field-level bounds and localised errors are implemented; the bounds are *form limits* for an entry, not clinical interpretations. No assay claim. |
| P3 | Result narrative with primary result, why, status, limitation | **PARTIAL** | The record states what is echoed and states explicitly that no clinical result exists. No sentence implies an immune assessment. |
| P4 | What-if scenario for vitamin D | **REJECTED** | A scenario panel exists to show how a score moves; with no score there is nothing legitimate to vary. |
| P5 | Current-status panel from `immune_resilience_score` | **REJECTED** | Status classification against a fabricated reference is a clinical conclusion. |
| P6 | Measurement-aware metric/imperial layer | **PARTIAL** | Vitamins are reported in ng/mL and nothing converts them; sleep is in hours. The tool declares metric/laboratory units only and shows an explicit notice when the global preference is imperial. |
| P7 | Bilingual/RTL result contract | **COMPLETE (target)** | Full EN/AR parity covering every visible string, including states, errors and GENIUS-12. |
| P8 | Visual summary | **REJECTED** | A chart of a fabricated score would add authority to a number that does not exist. The descriptive record is the table. |
| P9 | Grounded AI explanation | **REJECTED** | No AI explainer is attached to this route; health values are not sent to any provider. |
| P10 | Cross-tool handoff | **MANUAL_ONLY** | Manual-re-entry links only; no payload transfer. |

## Open gates (unchanged by this cycle)

| Gate | Status |
|---|---|
| D-CLIN specialist clinical sign-off | OPEN |
| D-C4 approved source pack for any immune model | OPEN |
| D-C5 referral wording | OPEN |
| D-W18 history / rating | OPEN |
| E4 production/preview deployment | NOT RUN |
| E5 independent audit | NOT RUN |
| Owner acceptance | PENDING |
| Release | NOT RELEASED |
