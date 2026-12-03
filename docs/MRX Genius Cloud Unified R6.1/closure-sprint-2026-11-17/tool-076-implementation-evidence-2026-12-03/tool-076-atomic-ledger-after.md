# Tool 076 — Post-Waiver Atomic Ledger (28 rows)

**Document ID:** TOOL-076-IMPLEMENTATION-ATOMIC-LEDGER-2026-12-03  
**Owner waiver:** `D-BATCH36-TOOL076-SCOPED-WAIVER-2026-12-03`  
**Original ledger:** `../tool-076-evidence-2026-12-03/tool-076-atomic-ledger.md` (preserved byte-identical; 0/28 at baseline)  
**Scope:** descriptive implementation evidence only. This is **not** Batch 36 acceptance and **not** owner release.

| ID | Requirement (unchanged ID/requirement) | Status | Evidence |
|---|---|---|---|
| A01 | Stable ID, slug, category and canonical routes preserved | **PASS (E3)** | toolId mrx.tool.076-blood-viscosity-calculator, slug tool-076-blood-viscosity-calculator, category medical-monitoring unchanged; hierarchical route 200; legacy route 308 -> hierarchical; registry/loader/catalog regressions PASS |
| A02 | EMPTY initial state; no HCT 44 / TP 7.0 / hydration / androgen defaults | **PASS (E3)** | TOOL_076_EMPTY_DRAFT is 12 empty strings; DOM test asserts 12 blank fields and state EMPTY; browser EN/AR EMPTY 0/12 |
| A03 | Remove auto-draft, loadDraft/saveDraft/clearDraft | **PASS (E3)** | privacy test greps adapters/contract/pipeline/component/genius for saveDraft\|loadDraft\|clearDraft; no match |
| A04 | Remove Bio-Dashboard persistence | **PASS (E3)** | privacy test greps for commitDashboardSnapshot\|Bio-Dashboard; no match |
| A05 | Remove AI context with health observations | **PASS (E3)** | privacy test greps for buildAiContext\|aiContext\|fetch(\|axios\|openai; no match; SmartToolsAIExperience excludes the slug |
| A06 | Remove fake 1970 timestamp | **PASS (E3)** | privacy test asserts 1970-01-01 absent; calculatedAt is an injected option, never a hardcoded epoch |
| A07 | No local health-data persistence, DB, Supabase, RLS, migration or cloud sync | **PASS (E3)** | privacy test greps localStorage\|sessionStorage\|indexedDB\|document.cookie\|supabase\|createClient; no match; no migration added |
| A08 | Strict input schema with units, bounds and optional fields | **PASS (E3)** | BloodViscosityInputSchema (zod strict): HCT 30-65, protein 4.5-10, measured value 0.1-200, shear 0.01-10000, temperature 4-42, real YYYY-MM-DD; schema test rejects coercion, null, NaN, Infinity and unknown keys |
| A09 | Strict result schema; no z.any() for findings/provenance | **PASS (E3)** | BloodViscosityResultSchema, MeasuredViscosityResultSchema and BloodViscosityCanonicalOutputSchema are strict; privacy test asserts no z.any( in Tool 076 sources |
| A10 | Deterministic descriptive engine; exact echo and record_id | **PASS (E3)** | describeBloodRheology echoes input verbatim, record_id blood-rheology-observation-v1; engine test asserts determinism and exact echo |
| A11 | No relative viscosity score 0-100 | **PASS (E3)** | no score field in input/result/UI/CSV; key finding VISCOSITY_SCORE removed; suppressed_outputs lists relative_viscosity_score NOT_AVAILABLE |
| A12 | No normal/borderline/elevated/critical bands | **PASS (E3)** | viscosity_band has no value path; result schema rejects it; UI shows the band panel as NOT AVAILABLE only |
| A13 | No synthetic cP estimate | **PASS (E3)** | no estimated_viscosity_cp field; pipeline test asserts output does not contain 1.45 or 0.0225; CSV exports NOT_AVAILABLE |
| A14 | No arbitrary protein/hydration corrections | **PASS (E3)** | engine adds no correction; protein_interpretation NOT_AVAILABLE with NO_VALIDATED_PROTEIN_VISCOSITY_MODEL; hydration_interpretation NOT_AVAILABLE |
| A15 | No androgen-derived thrombotic warning | **PASS (E3)** | androgen_exposure is echoed context only; androgen_interpretation NOT_AVAILABLE with SELF_REPORT_IS_NOT_A_THROMBOTIC_RISK_MODEL; thrombotic_risk NOT_AVAILABLE |
| A16 | No uncalibrated confidence or fixed 3.5-4.5 cP range | **PASS (E3)** | confidence null, dataQuality not_assessed, reference_range null; schema rejects numeric confidence and a 3.5-4.5 range; privacy test asserts no confidence: 0.x literal |
| A17 | clinical_assessment NOT_AVAILABLE; reference_range null; confidence null; dataQuality not_assessed | **PASS (E3)** | result literals enforced by strict schema; browser EN FULL panel shows Clinical assessment NOT_AVAILABLE; AR panel shows NOT_AVAILABLE with the localized reason |
| A18 | Guarded pipeline: strict input -> validated -> deterministic engine -> result validation -> descriptive validation -> canonical ToolOutput | **PASS (E3)** | lib/tools/r6/tool-076-blood-viscosity-calculator-pipeline.ts: input safeParse, observation safeParse, engine, BloodViscosityResultSchema safeParse, createToolOutput, isToolOutput, BloodViscosityCanonicalOutputSchema safeParse |
| A19 | Every failure returns { ok:false, error }; no raw engine passthrough | **PASS (E3)** | pipeline returns { ok:false, error } on every validation/contract failure; adapter delegates to the pipeline only; pipeline test asserts no output on failure |
| A20 | Five UI states EMPTY/PARTIAL/INVALID/FULL/DEGRADED | **PASS (E3)** | evaluateBloodRheologyDraft + DOM tests cover all five states (PARTIAL, INVALID, FULL, DEGRADED, EMPTY); data-r6-state attribute asserted per test |
| A21 | GENIUS-12 with CORE-5 [2,3,7,9,12] | **PASS (E3)** | 12 boxes rendered; DOM test asserts exactly 12 boxes and data-core values c2,c3,c7,c9,c12 in order; History/Rating not rendered |
| A22 | EN/AR and RTL/LTR result copy | **PASS (E3)** | i18n parity test: identical 127-key EN/AR sets, no placeholders; browser: EN dir=ltr, /ar dir=rtl at 390 and 1440 with Arabic-Indic digit ٥٢ normalized to 52 |
| A23 | Accessibility and 390/1440 px layouts | **PASS (E3)** | every field is a labelled input with help text and aria-invalid/aria-describedby on error; alerts are role=alert; browser measured innerWidth 390 and 1440 with scrollWidth equal to viewport (no horizontal overflow) in EN and AR |
| A24 | Local CSV only on explicit user action | **PASS (E3)** | export fires only from the export button; DOM test asserts createObjectURL not called before the click and called once after it; CSV carries entered values and NOT_AVAILABLE clinical outputs |
| A25 | Privacy: no storage, database, cloud sync or AI transfer | **PASS (E3)** | privacy test over 5 sources; browser session recorded 0 network entries and 0 console entries after reload and interaction |
| A26 | Focused Tool 076 tests for schema, echo, provenance, states, score/cP rejection, pipeline, privacy, CSV, i18n, RTL, GENIUS | **PASS (E3)** | 9 focused files / 47 tests PASS (schema, engine, contract, pipeline, P-03, privacy, i18n, DOM, adapter batch) |
| A27 | Browser EN/AR desktop/mobile evidence | **PASS (E3)** | 5 screenshots stored in browser/: EN 1440 empty, EN 1440 full, EN 390 full, AR 390 full, AR 1440 full |
| A28 | TypeScript, scoped ESLint, production build and route probes | **PASS (E3)** | npx tsc --noEmit exit 0; scoped eslint 0 errors (only ignore warnings plus 2 unused-import warnings since fixed); next build exit 0, 505/505 static pages; route probes 200/308/200 |

**Totals:** 28/28 PASS at E3-local implementation evidence; **0** FAIL; **0** NOT_RUN; **0** BLOCKED in this implementation ledger.  
**Percentage:** 100.00% of the 28 implementation requirements.

## What this 100% does and does not mean

- It means every item in this **Tool 076 descriptive implementation** ledger has E3-local source, test, build or browser evidence.
- It does **not** mean Batch 36 is accepted: Batch 36 remains BLOCKED.
- It does **not** mean E4 clinical approval, E5 deployed validation, D-C4 legal/source approval, D-CLIN model sign-off or owner release. Those gates remain independently closed/pending.
- The legacy clinical model remains retired; no clinical output is produced.
