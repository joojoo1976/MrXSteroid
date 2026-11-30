# Tool 062 — R2–R7 Implementation Record (2026-11-29)

**Tool:** `mrx.tool.062-prostate-health-manager` — Prostate Health Manager / مدير صحة البروستاتا
**Scope:** guarded descriptive PSA arithmetic. **Not** a diagnosis, risk score, screening rule, referral or clinical assessment.
**Status:** implementation complete locally; **E3-local only**; **NOT RELEASED**.

## 1. Why the legacy implementation was replaced

The R0 baseline found age ceilings `2.0/2.5/3.5/4.5/6.5`, a `0.75 ng/mL/year` rise warning, three PSA bands, `0.85/0.75` confidence, a fabricated `0–2.5` reference range, defaults `age=55` and `psa=3.0`, dashboard save, an AI context object and fake `1970-01-01` timestamps. No approved clinical source pack, referral wording or clinical model exists.

Those behaviours were retired, not relabelled. The replacement is an arithmetic surface whose clinical fields are literal `NOT_AVAILABLE` values.

## 2. Guarded path

```text
Strict Input (two fields)
  → Zod strict input validation
  → Pure deterministic engine (difference / percentage / direction only)
  → Result schema validation
  → Descriptive-result schema validation (N/A literals, null range/confidence)
  → isToolOutput + full output schema validation
  → Canonical ToolOutput
```

Any failed guard returns no result. A thrown guard is caught by the component and shown as `DEGRADED`; no substitute value is generated.

## 3. Input contract

| Field | Type | Rule |
|---|---|---|
| `current_psa_ng_ml` | number, required | finite, `0…1000`, max 3 decimals |
| `previous_psa_ng_ml` | number or null, optional | same technical rules |

- `0…1000` is a **technical input guard**, not a clinical normal range.
- No age, family history, DRE, assay, medication, date, interval or symptom input exists.
- Arabic-Indic digits and `٫` are normalized; empty is empty, never zero.
- The form starts blank. No defaults are prefilled.

## 4. Deterministic result

For `current` and optional `previous`:

```text
difference = round(current - previous, 3)
percent    = round((current - previous) / previous * 100, 1)   when previous > 0
direction  = sign of difference, or not_comparable when previous is null
```

- Previous null → difference null, percentage null, `percent_change_reason=NO_PREVIOUS_VALUE`, `direction=not_comparable`.
- Previous zero → numeric difference, percentage null, `percent_change_reason=PREVIOUS_ZERO`.
- No age ceiling, age band, velocity, doubling time, risk band, reference range, confidence or clinical classification is computed.
- No clock, random source, network, storage or locale branch exists in the engine.

## 5. Contract literals

| Field | Literal | Reason |
|---|---|---|
| `clinical_assessment` | `NOT_AVAILABLE` | `NO_APPROVED_CLINICAL_MODEL` |
| `risk_interpretation` | `NOT_AVAILABLE` | `NO_VALIDATED_RISK_MODEL` |
| `screening_recommendation` | `NOT_AVAILABLE` | `NO_APPROVED_PERSONAL_SCREENING_RULE` |
| `velocity_interpretation` | `NOT_AVAILABLE` | `NO_VERIFIED_INTERVAL_OR_ASSAY` |
| `measurement_comparability` | `NOT_ASSESSED` | `ASSAY_AND_CLINICAL_CONTEXT_UNKNOWN` |
| `reference_range` | `null` | No approved range |
| `provenance.confidence` | `null` | Not calibrated |
| `provenance.dataQuality` | `not_assessed` | No validation dataset |
| `claims_suppressed` | `12` | All clinical claims E0 |

The formula identifier is `descriptive-psa-difference-v1`; `constants_id` is `none`.

## 6. Suppressed claims

The twelve recorded claims cover: age-specific ceiling, normal/abnormal labeling, `0.75` referral rule, diagnosis/exclusion, single-value exclusion, biopsy/imaging/biomarker referral, individual screening interval, velocity diagnosis, risk score, treatment/drug advice, age-only interpretation and a validated clinical model. Each has `source=null`, `publisher=null`, `evidenceLevel=E0`, `status=PENDING_SPECIALIST_APPROVAL` and `suppressed=true`.

They are not evaluated and cannot be emitted by the result schema.

## 7. Files

### Created

| Path | Role |
|---|---|
| `components/tools/tool-062-prostate-health-manager.genius.tsx` | 12-box GENIUS surface with CORE-5 |
| `lib/tools/r6/tool-062-prostate-health-manager-contract.ts` | Draft, parser, states, claims, capability, CSV |
| `lib/tools/r6/tool-062-prostate-health-manager-pipeline.ts` | Guarded pipeline and canonical output |
| `lib/tools/schemas/tool-062-prostate-health-manager.test.ts` | Strict input/result tests |
| `lib/tools/r6/tool-062-prostate-health-manager-contract.test.ts` | Parser/state/claims/CSV tests |
| `lib/tools/r6/tool-062-prostate-health-manager-pipeline.test.ts` | Guarded-envelope tests |
| `components/tools/tool-062-prostate-health-manager.test.tsx` | UI, i18n, CORE tests |
| `components/tools/tool-062-prostate-health-manager.degraded.test.tsx` | Forced pipeline-failure test |

### Replaced

| Path | Change |
|---|---|
| `components/tools/tool-062-prostate-health-manager.tsx` | Legacy 125-line form replaced by blank-first guarded UI |
| `lib/tools/engines/tool-062-prostate-health-manager.ts` | Ceiling/velocity/band engine replaced by pure arithmetic |
| `lib/tools/schemas/tool-062-prostate-health-manager.ts` | Loose schema replaced by strict schemas and N/A literals |
| `lib/tools/adapters/tool-062-prostate-health-manager.ts` | Fake confidence/range removed; delegates to pipeline |
| `i18n/tool-062-prostate-health-manager.json` | 9 keys/locale expanded to 143 keys/locale, including cross-tool label/reason keys |
| `lib/tools/engines/tool-062-prostate-health-manager.test.ts` | Golden ceiling/band tests replaced by arithmetic tests |

### Shared edits

| Path | 062-specific change |
|---|---|
| `lib/tools/smartToolsCatalog7.ts` | Description changed to descriptive PSA difference; identity fields untouched |
| `lib/tools/r6/manifest.ts` | Slug added to `R6_EXEMPT_SLUGS` so generic boxes do not duplicate GENIUS |
| `lib/tools/r6/manifest.test.ts` | Explicit 062 exemption assertion |
| `components/smarttools/SmartToolsAIExperience.tsx` | 062 added to AI suppression set |
| `components/smarttools/SmartToolsAIExperience.test.tsx` | 062 no-AI test |
| `lib/tools/adapters/tool-061-065-batch.test.ts` | 062 expectation changed from `PSA_BAND` to descriptive arithmetic |

No change was made to `lib/tools/registry.ts`, `lib/tools/categories.ts`, the dynamic route or the legacy redirect.

## 8. UI states and GENIUS-12

| State | Surface |
|---|---|
| `EMPTY` | Blank fields, no primary result, no errors |
| `PARTIAL` | Previous only; no result |
| `INVALID` | Localized error, `aria-invalid`, no result |
| `FULL` | Current; difference/percentage when previous exists; N/A panels |
| `DEGRADED` | Guard failure; no primary result, no substitute |

Boxes: 1 KPI, 2 primary result, 3 formula, 4 inputs, 5 what-if, 6 sensitivity, 7 safety, 8 cross-tool, 9 evidence, 10 export, 11 history, 12 feedback/next actions. CORE-5 marks are `c1…c5` on boxes **2, 3, 7, 9, 12**.

The primary is `difference` only when a previous value exists; otherwise it is the current value with `not_comparable`.

Export is disabled until `FULL`. The CSV reports `NOT_AVAILABLE` for clinical, risk, screening, velocity and comparability fields. History and rating are `NOT_AVAILABLE` because W18 is not approved. No draft, database, session, cloud, rating or AI transfer exists.

## 9. Privacy boundary

- No localStorage/sessionStorage/cookie write of PSA values.
- No health-value network request; no AI panel.
- Refresh clears both fields and the result.
- Cross-tool links require manual re-entry; no URL or storage transfer.
- Global Smart Tools shell traffic (SEO keywords, translation, geo, noise SVG) is documented in the browser evidence and carries no PSA value.

## 10. Remaining external gates

The implementation is complete for the safe descriptive scope. It is **not released**. D-C4, D-C5, D-CLIN, E4 deployment validation and owner acceptance remain open. A clinical model cannot be added without a new approved source pack and a new cycle.

See `tool-062-atomic-ledger-2026-11-29.md`, `tool-062-open-gates-2026-11-29.md` and `tool-062-closure-2026-11-29.md`.
