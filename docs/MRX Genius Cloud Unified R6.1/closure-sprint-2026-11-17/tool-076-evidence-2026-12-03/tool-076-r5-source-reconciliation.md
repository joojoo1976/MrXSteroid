# Tool 076 — R5 Formula and Scientific-Source Reconciliation

**Status:** source reconciliation complete; **no validated viscosity model accepted**.  
**Implementation:** **BLOCKED** by the R5 Batch 36 gate (separate from the scientific conclusion).  
**Date:** 2026-12-03.  
**Baseline:** `dfef7933e3524aad93a1bfafdb2331dc0ff678a1`.

## 1. Question

Can the existing Tool 076 produce a defensible individual blood-viscosity result from hematocrit, total protein, self-reported hydration and androgen exposure?

**Answer: no.** The existing output is not a laboratory measurement, has no method or shear-rate provenance, and is not supported by a published prediction model suitable for this product. No replacement equation is accepted.

## 2. Sources reviewed

| ID | Full citation | What it establishes | Limits |
|---|---|---|---|
| S1 | Rosencranz R, Bogen SA. Clinical laboratory measurement of serum, plasma, and blood viscosity. *Pathology Patterns Reviews*. 2006;125(suppl 1):S78–S86. DOI: 10.1309/FFF7U8RRPK26VAPY. PMID: 16830959. https://pubmed.ncbi.nlm.nih.gov/16830959/ | Serum, plasma and whole blood are distinct specimens; capillary, falling-sphere and rotational viscometers are different methods; instrument choice depends on specimen and clinical question. | Review; does not supply an HCT-based individual prediction equation. |
| S2 | Valério de Arruda M, Cruz Silva A, Fernandes Galduróz JC, Ferreira Galduróz R. Standardization for obtaining blood viscosity: A systematic review. *European Journal of Haematology*. 2021;106(5):597–605. DOI: 10.1111/ejh.13594. https://doi.org/10.1111/ejh.13594 | Across 50 articles, measurement conditions varied; 37 °C is recommended to approximate in-vivo viscosity; shear rates should span 0.1–1000 s⁻¹; equipment varies widely. | A methods review, not a validated individual prediction model. It states BV cannot be summarized by a single value. |
| S3 | Nader E, Skinner S, Romana M, et al. Blood rheology: key parameters, impact on blood flow, role in sickle cell disease and effects of exercise. *Frontiers in Physiology*. 2019;10:1329. DOI: 10.3389/fphys.2019.01329. PMCID: PMC6842957. https://pmc.ncbi.nlm.nih.gov/articles/PMC6842957/ | Blood is non-Newtonian, shear-thinning, thixotropic and viscoelastic. The same blood can be about 60 cP at 0.1 s⁻¹ and 5–6 cP at 200 s⁻¹. HCT, plasma viscosity, RBC deformability and RBC aggregation all matter. | Review; explicitly says blood viscosity cannot be summarized by one value. |
| S4 | Rosenson RS, McCormick A, Uretz EF. Distribution of blood viscosity values and biochemical correlates in healthy adults. *Clinical Chemistry*. 1996;42(8):1189–1195. DOI: 10.1093/clinchem/42.8.1189. | In 126 healthy adults at 37 °C, mean whole-blood viscosity was 3.26 ± 0.43, 4.37 ± 0.60 and 5.46 ± 0.84 mPa·s at 100, 50 and 1 s⁻¹ respectively. Mean plasma viscosity was 1.39 ± 0.08 mPa·s; serum 1.27 ± 0.06 mPa·s. | Reference values are cohort- and method-specific; they are not a universal 3.5–4.5 cP range and do not validate an HCT-only equation. |
| S5 | Bull BS, Chien S, Dormandy JA, et al. Guidelines for measurement of blood viscosity and erythrocyte deformability. *Clinical Hemorheology and Microcirculation*. 1986;6(5):439–453. DOI: 10.3233/CH-1986-6510. | ICSH guidance requires defined sample handling, rheological instrument evaluation and measurement conditions; viscosity is method-dependent. | Guidelines for measurement, not a predictive formula. |

Access date for all sources: **2026-12-03**.

## 3. What the sources permit and forbid

### Permitted as observations

- A user-entered hematocrit value can be recorded as a user-entered laboratory value, with its unit and source.
- A user-entered total protein value can be recorded as a separate laboratory observation.
- Self-reported hydration context and androgen exposure can be recorded as **self-report**, not as measured blood rheology.
- A user-entered viscosity result can be displayed as a **measured observation** only if the record identifies the specimen (whole blood, plasma or serum), the unit (cP or mPa·s), the method/instrument and the shear conditions. If those are missing, the value cannot be interpreted and must not be turned into a risk category.

### Forbidden by the evidence

- Converting HCT alone into an individual whole-blood viscosity in cP.
- Treating a regression fitted to a research cohort as a clinical measurement for an individual.
- Assigning normal/borderline/elevated/critical bands without a source-approved method, population and cut-offs.
- Adding arbitrary protein, hydration or androgen corrections.
- Presenting a calculated number as a laboratory result.
- Claiming a universal 3.5–4.5 cP reference interval.
- Inferring thrombosis, hyperviscosity syndrome or treatment need from these inputs.

## 4. Legacy engine audit

Existing expression:

```text
baseCp = 1.45 * exp(0.0225 * hematocrit_pct)
```

| Component | Observed implementation | Source status | R5 decision |
|---|---|---|---|
| Base cP equation | `1.45 * exp(0.0225 * HCT)` | No citation, no population, no specimen, no shear rate, no temperature, no method | **REJECT** — unsourced synthetic output |
| Total-protein correction | Add `(TP − 7.5) × 0.4` when TP > 7.5 | No source; assumes a linear cP correction independent of specimen and method | **REJECT** |
| Dehydration correction | Add 0.5 cP | No source; self-report is not a measured hemoconcentration | **REJECT** |
| Well-hydrated correction | Subtract 0.2 cP, floor at 3.0 | No source; arbitrary floor | **REJECT** |
| Androgen warning | At HCT ≥ 50, emit “androgen-induced erythrocytosis compounds thrombotic strain” | No source; causal thrombotic claim not established by this input set | **REJECT** |
| Relative score | Map cP 2.8–7.0 to 5–100 | Arbitrary endpoints and clipping | **REJECT** |
| Bands | HCT ≥ 47/50/54 or cP ≥ 4.5/5.0/6.0 | Mixed HCT and synthetic-cP thresholds; no guideline or method | **REJECT** |
| Reference range | 3.5–4.5 cP | Contradicted by S4 and by shear dependence in S3; no method | **REJECT** |
| Confidence | 0.8 manual / 0.7 other | Uncalibrated and not a property of the measurement | **REJECT** |

### Numerical illustration, not validation

| HCT (%) | Legacy output (cP) |
|---:|---:|
| 30 | 2.85 |
| 36 | 3.26 |
| 40 | 3.57 |
| 44 | 3.90 |
| 47 | 4.17 |
| 50 | 4.47 |
| 54 | 4.89 |
| 60 | 5.59 |
| 65 | 6.26 |

The table demonstrates only what the expression computes. It does not validate any value. At HCT 54 the legacy code calls the result “critical” even though its own synthetic cP is below 5.0; the classification and the number are separate arbitrary constructs.

## 5. Mathematical conclusion

No model in the reviewed sources maps **HCT + total protein + hydration self-report + androgen self-report** to an individual whole-blood viscosity in cP with a defined specimen, instrument, temperature and shear rate. Published equations are population/regression descriptions that require measured HCT and often plasma-protein data; they are not interchangeable with viscometry and do not support individual clinical classification.

Therefore:

- **No formula is accepted.**
- **No replacement constants are invented.**
- **No cP output, score, band, confidence or fixed reference range may be retained.**
- **No “three golden cases” can validate a non-existent model.** Golden cases are defined below only for the future descriptive record’s validation and echo behavior.

## 6. Proposed safe scope for a future authorized cycle

This is a **proposal**, not implemented code.

### Inputs

- Hematocrit, `%`, required, with an explicit user-entered laboratory provenance.
- Total protein, `g/dL`, optional.
- Hydration context, optional self-report: `dehydrated | adequate | well_hydrated | unknown`. It is context, not a measurement.
- Androgen exposure, optional self-report: `yes | no | unknown`. No thrombotic inference.
- Optional measured viscosity observation: value, unit (`cP` or `mPa·s`), specimen (`whole_blood | plasma | serum`), method/instrument, shear rate `s⁻¹`, temperature `°C`.

### Outputs

- Exact echo of every entered field.
- A deterministic `record_id`.
- `measured_viscosity`: the entered observation only if specimen, unit, method and shear conditions are complete; otherwise `NOT_AVAILABLE` with the missing-provenance reason.
- `clinical_assessment: NOT_AVAILABLE`.
- `reference_range: null`.
- `confidence: null`.
- `dataQuality: not_assessed`.
- Explicit limitations and a `claims_suppressed` list.

### Explicitly absent

- No relative score.
- No normal/borderline/elevated/critical bands.
- No synthetic cP.
- No protein, hydration or androgen correction.
- No androgen thrombotic warning.
- No diagnosis, treatment or emergency instruction.

### Future validation cases

| Case | Input | Expected |
|---|---|---|
| G1 | HCT 44, TP 7.2, hydration adequate, androgen no | exact echo; no score; clinical assessment N/A; measured viscosity N/A |
| G2 | HCT 54, TP absent, hydration dehydrated, androgen yes | exact echo; no warning; no band; all clinical outputs N/A |
| G3 | HCT 30, TP 10.0, no measured viscosity | exact echo; no synthetic cP; reason states no measured viscosity |
| B1 | HCT 29.9 / 65.1 / NaN / Infinity | rejected by strict input schema; no result |
| B2 | measured whole blood 4.8 cP, no shear/method | value not interpreted; provenance incomplete or rejected |
| B3 | measured whole blood 4.8 cP, rotational, 100 s⁻¹, 37 °C | measured observation displayed; no reference category invented |

## 7. R5 decision

**Scientific decision:** reject the legacy model; use only a descriptive rheology observation record if a future cycle is authorized.  
**Implementation decision:** **BLOCKED** — Batch 36 is not accepted and no waiver exists. No production file was changed.

**R5 status:** COMPLETE for source reconciliation.  
**Model status:** NOT_AVAILABLE — no validated model accepted.  
**Claim status:** suppressed at E0.
