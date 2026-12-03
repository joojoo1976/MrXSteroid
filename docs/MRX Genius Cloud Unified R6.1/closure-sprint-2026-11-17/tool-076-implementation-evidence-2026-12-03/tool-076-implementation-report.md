# Tool 076 — Implementation Report

**Document ID:** TOOL-076-IMPLEMENTATION-REPORT-2026-12-03  
**Tool ID:** `mrx.tool.076-blood-viscosity-calculator`  
**Slug:** `tool-076-blood-viscosity-calculator`  
**Category:** `medical-monitoring`  
**Canonical route:** `/smarttools/medical-monitoring/tool-076-blood-viscosity-calculator`  
**Legacy route:** `/smarttools/tool-076-blood-viscosity-calculator` → 308 canonical  
**Source commit:** `cde0ceb0`  
**Authorization:** owner scoped waiver `D-BATCH36-TOOL076-SCOPED-WAIVER-2026-12-03`

## 1. Scope decision

The owner authorised Tool 076 alone to proceed as a **descriptive blood-rheology observation record**. This implementation follows that scope. It deliberately removes the legacy clinical model rather than repairing or validating it.

Explicitly not changed by the waiver: Batch 36 acceptance, Batch 37/38, Tools 077/078, E4 clinical approval, E5 deployed validation, D-C4, D-CLIN and owner release.

## 2. Input contract

`lib/tools/schemas/tool-076-blood-viscosity-calculator.ts` defines strict Zod schemas.

| Field | Rule |
|---|---|
| `hematocrit_pct` | required finite number, 30–65 |
| `total_protein_g_dl` | optional finite number, 4.5–10.0 |
| `hydration_status` | optional enum: dehydrated / adequate / well_hydrated / unknown |
| `androgen_exposure` | optional enum: yes / no / unknown |
| `measured_viscosity.value` | optional finite number, 0.1–200 |
| `measured_viscosity.unit` | cP or mPa_s |
| `measured_viscosity.specimen` | whole_blood, plasma or serum |
| `measured_viscosity.shear_rate_s` | optional 0.01–10,000 s⁻¹ |
| `measured_viscosity.method` | optional short text |
| `measured_viscosity.temperature_c` | optional 4–42 °C |
| `measured_viscosity.measured_on` | optional real YYYY-MM-DD date |
| `measured_viscosity.source` | optional short text |

All objects are `.strict()`; unknown keys fail. Numbers are not coerced from strings. NaN and Infinity fail. The canonical envelope is separately validated by `BloodViscosityCanonicalOutputSchema`, with exact `ToolOutput` fields, `confidence: null`, `dataQuality: 'not_assessed'` and `referenceRange: null`.

## 3. Engine and provenance

`lib/tools/engines/tool-076-blood-viscosity-calculator.ts` exports `describeBloodRheology` and a compatibility alias `calculateBloodViscosity`. It is deterministic and side-effect free.

- `hematocrit_pct` and all optional context are echoed exactly.
- `record_id` is `blood-rheology-observation-v1`.
- A measured viscosity is returned with its specimen, unit, shear rate, method, temperature, date and source.
- `provenance_status` is `COMPLETE` when method, temperature, date, source and (for whole blood) shear rate are present; otherwise `PARTIAL`.
- `comparison_status` is always `NOT_AVAILABLE`; the reason is `INCOMPLETE_MEASUREMENT_CONTEXT` or `NO_METHOD_MATCHED_REFERENCE_INTERVAL`.
- `hematocrit_interpretation`, `protein_interpretation`, `hydration_interpretation`, `androgen_interpretation` and `clinical_assessment` are always `NOT_AVAILABLE`.
- `reference_range`, `confidence` are null; `dataQuality` is `not_assessed`.
- `claims_suppressed` is 10 and `suppressed_outputs` enumerates six suppressed fields.

There is no equation, no correction factor and no risk inference anywhere in the engine.

## 4. Guarded pipeline (P-03)

`lib/tools/r6/tool-076-blood-viscosity-calculator-pipeline.ts` implements:

1. `BloodViscosityInputSchema.safeParse(rawInput)`;
2. `BloodViscosityObservationSchema.safeParse({...input, record_id})`;
3. deterministic engine call inside try/catch;
4. `BloodViscosityResultSchema.safeParse(result)`;
5. `createToolOutput` with the descriptive provenance and 9 key findings;
6. `isToolOutput(output)`;
7. `BloodViscosityCanonicalOutputSchema.safeParse(output)`.

Any failure returns `{ ok: false, error }`. There is no raw engine passthrough and no unvalidated envelope.

The separate `tool-076-blood-viscosity-calculator-p03.test.ts` mocks a malformed engine result and proves that `BloodViscosityResultSchema` rejects it before an envelope is built.

## 5. Contract and UI

`lib/tools/r6/tool-076-blood-viscosity-calculator-contract.ts` owns the 12-field empty draft, numeric normalisation (Western and Arabic-Indic digits), state evaluation, claims registry, cross-tool links and CSV serialization.

`components/tools/tool-076-blood-viscosity-calculator.tsx` provides:

- heading **Blood Viscosity Calculator** / **حاسبة لزوجة الدم** with a descriptive subtitle;
- 12 labelled fields with help text; optional fields are explicitly marked;
- five states: `EMPTY`, `PARTIAL`, `INVALID`, `FULL`, `DEGRADED`;
- explicit `NOT AVAILABLE` panels for estimated viscosity, score, band, thrombotic risk, probability and clinical severity;
- measured-viscosity provenance shown as `COMPLETE`/`PARTIAL`;
- local CSV export only on explicit button activation;
- no defaults, no localStorage/sessionStorage, no database, no AI context and no dashboard write.

The visible name is preserved. The subtitle and scope notice state that the record does not calculate viscosity or assess risk.

## 6. GENIUS-12 and i18n

`components/tools/tool-076-blood-viscosity-calculator.genius.tsx` renders exactly 12 boxes. CORE-5 is exactly `[2,3,7,9,12]`. History and Rating are not rendered because W18 is not approved.

`i18n/tool-076-blood-viscosity-calculator.json` contains 127 EN keys and 127 AR keys with exact parity. Arabic RTL is applied through the tool section `dir="rtl"`, with Arabic-Indic input normalised for the descriptive output.

## 7. Test and runtime evidence

| Check | Result |
|---|---|
| Focused Tool 076 tests | 9 files / 47 tests PASS |
| Related registry/manifest/loader/catalog regressions | 8 files / 55 tests PASS |
| TypeScript | exit 0, no diagnostics |
| Scoped ESLint (production sources) | exit 0, no output |
| Production build | exit 0, 505/505 static pages |
| Canonical EN route | 200 |
| Canonical AR route | 200 |
| Legacy route | 308 to canonical |
| Browser EN/AR 390 and 1440 | no horizontal overflow, 0 console entries, 0 network entries |
| Full suite | 7,500 pass / 48 fail; **0 Tool 076 failures** |

The full suite is not green and is documented as such. The failures are outside Tool 076's source scope.

## 8. Retirement of the legacy model

No legacy cP estimate, score, band, reference range, correction, confidence, thrombotic/hyperviscosity prediction, diagnosis, treatment or emergency advice remains in the Tool 076 implementation. The claims suppression matrix records the ten suppressed claim families and their enforcement.

## 9. Evidence limitations

- E4 clinical review was not performed and is not claimed.
- E5 deployed/independent validation was not performed and is not claimed.
- No deployment occurred; browser evidence is local production-build evidence.
- Full-repository failures are recorded, not hidden.
- This package supports a scoped Tool 076 implementation review only. It does not accept Batch 36 or release the tool.
