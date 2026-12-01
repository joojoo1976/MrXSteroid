# Tool 062 — Medical Model and Source Validation Report

- **Date:** 2026-11-29
- **Status:** **NO APPROVED CLINICAL MODEL** — the legacy age-ceiling/band/velocity model is retired from the product.
- **Decision:** output only descriptive arithmetic; `clinical_assessment = NOT_AVAILABLE`, `reference_range = null`, `confidence = null`, `dataQuality = not_assessed`.
- **Authority:** this report identifies and evaluates sources; it does not grant D-C4, D-C5 or D-CLIN approval. Those remain `PENDING_OWNER`.

## 1. What the legacy model claimed

| Legacy element | Value | Claim implied |
|---|---|---|
| Age ceiling | <40: 2.0; 40–49: 2.5; 50–59: 3.5; 60–69: 4.5; ≥70: 6.5 ng/mL | A PSA above the age value is “above ceiling” |
| Annual rise | >0.75 ng/mL | A “rapid rise” warning |
| Bands | `age-normal`, `above-age-ceiling`, `notably-elevated` | Individual severity classification |
| Adapter | confidence 0.85/0.75; range 0–2.5 | Fabricated certainty and a universal range |

No source pack, population statement, assay statement, clinical reviewer or owner approval accompanies these values in the repository.

## 2. Source-by-source validation

### 2.1 Age-specific reference ranges

**Citation:** Oesterling JE, Jacobsen SJ, Chute CG, et al. “Serum prostate-specific antigen in a community-based population of healthy men: establishment of age-specific reference ranges.” *JAMA.* 1993;270(7):860–864. doi:10.1001/jama.270.7.860. PMID 7688054.

**What it actually reports:** a prospective community cohort in Olmsted County, Minnesota; 471 men aged 40–79 with no evidence of prostate cancer on PSA, DRE and transrectal ultrasound; Tandem-R PSA assay; upper limits taken at the 95th percentile: 40–49 = 2.5, 50–59 = 3.5, 60–69 = 4.5, 70–79 = 6.5 ng/mL.

**What it does not support:**

1. It does **not** provide a `<40 = 2.0` value. The legacy first band has no source in this paper; 2.0 is therefore an unsourced legacy addition.
2. It is a **reference-range study in a selected healthy cohort**, not a diagnostic threshold or a treatment trigger.
3. It predates modern assay standardisation and modern multi-step screening pathways.
4. It does not validate the legacy `ceiling × 2 = notably-elevated` band; that cutoff is invented by the engine.
5. It does not establish that age alone explains an individual PSA.

**Conclusion:** the age ceilings are historical reference-range observations, not an approved individual classification model.

### 2.2 PSA velocity / annual rise

**Citation:** Carter HB, Pearson JD, Metter EJ, et al. “Longitudinal evaluation of prostate-specific antigen levels in men with and without prostate disease.” *JAMA.* 1992;267(16):2215–2220. PMID 1372942.

**What it reports:** a longitudinal cohort analysis that proposed a PSA velocity threshold around 0.75 ng/mL/year to distinguish men with prostate cancer from those with benign disease.

**Guideline check:** AUA/SUO 2023, statement 9: “For people undergoing prostate cancer screening, clinicians should not use PSA velocity as the sole indication for a secondary biomarker, imaging, or biopsy.” The guideline notes that adding PSA velocity at various thresholds did not improve prediction of clinically significant cancer in large studies, and that very high velocity may reflect inflammation.

**What the legacy tool did wrong:** it converted a research observation into an automatic warning and a “see urologist” instruction, without interval verification, assay comparability, DRE, family history, prior biopsy or clinical review.

**Conclusion:** retire the 0.75 warning and do not calculate annual velocity. The safe tool may show an absolute difference between two entered values, but must not label it as a rate, a rise, or a referral trigger.

### 2.3 Screening versus diagnostic evaluation

**Citations:**

- AUA/SUO 2023 Early Detection of Prostate Cancer guideline, statements 1–9, https://www.auanet.org/documents/Guidelines/PDF/2023%20Guidelines/EDPC%20Unabridged%20FINAL%20090523%20%2814%29.pdf
- AUA/SUO guideline page, https://www.auanet.org/guidelines-and-quality/guidelines/early-detection-of-prostate-cancer-guideline
- NCI, “Prostate-Specific Antigen (PSA) Test,” https://www.cancer.gov/types/prostate/psa-fact-sheet

**Key points:**

- Screening is a **shared decision** using PSA as the first test, followed by repeat PSA when newly elevated, then risk assessment and, only when indicated, secondary biomarkers, imaging or biopsy.
- The guideline does not define a single age-specific PSA ceiling that this tool may apply.
- Diagnostic evaluation includes repeat testing, DRE, risk calculators, biomarkers, imaging and biopsy; none is present in Tool062.
- A PSA number alone cannot establish or exclude cancer.

### 2.4 Assay, laboratory and biological variability

**Citations:**

- Labcorp test information 010322, https://www.labcorp.com/tests/010322/prostate-specific-antigen-psa: PSA values measured by different testing procedures cannot be directly compared and results are not absolute evidence of malignant disease.
- StatPearls, “Prostate Specific Antigen,” https://ncbi.nlm.nih.gov/books/NBK557495/: different laboratory tests can cause variation; prostatitis, DRE, hard bowel movement, urologic instrumentation and recent ejaculation can increase PSA.
- NCI PSA fact sheet: BPH and prostatitis can raise PSA; infection/inflammation or recent biopsy can raise it for a month or two; vigorous exercise and ejaculation can raise it transiently.

**Implication:** two entered values may not be comparable. The tool must show this as a limitation, not silently compute a clinical trend.

### 2.5 Medications and clinical context

**Citation:** FDA-approved finasteride (PROSCAR) label, https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/020180s050lbl.pdf: finasteride reduces serum PSA by approximately 50% within six months; a new baseline is recommended after at least six months.

**Implication:** a PSA difference can be caused by a drug, not by disease. The tool has no medication input and must not infer biology. If a medication field were added later, it would require its own approved wording and clinical review.

### 2.6 Prostate volume and symptoms

Oesterling 1993 reports that PSA correlates with age and prostatic volume. The tool does not measure prostate volume, DRE, symptoms, family history, ancestry, prior biopsy or germline status. It therefore cannot adjust for these factors or claim that age alone interprets PSA.

## 3. Screening / interpretation / risk / diagnosis / referral separation

| Layer | Can Tool062 do it? | Reason |
|---|---|---|
| Display an entered PSA with its unit | Yes | Direct user data |
| Arithmetic difference between two entered values | Yes, with caveats | Pure subtraction; no clinical meaning asserted |
| Say a value is normal/abnormal | No | No approved individual threshold; D-CLIN absent |
| Assign a risk band or cancer probability | No | No validated model; no calibration |
| Recommend screening intervals | No | Guideline is shared-decision and risk-group specific; not individualized here |
| Recommend referral, biopsy, imaging or drug | No | D-C5 absent; would be medical advice |
| Diagnose or exclude cancer | No | Impossible from PSA alone |
| Predict future PSA or cancer | No | No longitudinal model or validated inputs |
| Interpret PSA velocity | No | AUA says not a sole indication; interval/assay unknown |
| Provide a reference range | No | Population/assay-dependent; no approved range |
| Provide a confidence score | No | No calibration study |

## 4. Verdict

1. The legacy age ceilings are **not approved for individual classification**. The `<40 = 2.0` value is unsourced; the remaining values come from a 1993 95th-percentile reference-range cohort, not a diagnostic model.
2. The 0.75 ng/mL/year warning is **not approved** and conflicts with current AUA/SUO guidance against using velocity as the sole indication.
3. The three bands and the `ceiling × 2` cutoff have **no source** and are retired.
4. A single PSA or a two-value difference cannot support diagnosis, risk, referral, treatment or a reference range.
5. The maximum safe product is **descriptive arithmetic with explicit limitations**. Clinical fields remain `NOT_AVAILABLE`; the source register remains `IDENTIFIED_NOT_APPROVED` until D-C4/D-C5/D-CLIN and owner acceptance.

## 5. Source register

| ID | Source | Publisher | Date | Population / scope | Status | Use in this cycle |
|---|---|---|---|---|---|---|
| S-062-01 | Oesterling et al., JAMA 270:860–864 | JAMA / Mayo | 1993-08-18 | 471 healthy men 40–79, Olmsted County, Tandem-R assay, 95th percentile | IDENTIFIED_NOT_APPROVED | Explains origin and limits; **not used** |
| S-062-02 | Carter et al., JAMA 267:2215–2220 | JAMA / Johns Hopkins | 1992-04-22 | Longitudinal cohort; PSA velocity research threshold | IDENTIFIED_NOT_APPROVED | Explains retired 0.75 warning; **not used** |
| S-062-03 | AUA/SUO Early Detection of Prostate Cancer guideline | AUA / SUO | 2023 | Adults considering screening; shared decision; repeat PSA; no velocity as sole indication | IDENTIFIED_NOT_APPROVED | Constraint on product claims; **not a Tool062 model** |
| S-062-04 | NCI PSA fact sheet | U.S. National Cancer Institute | Reviewed 2022/current page | Patient-facing PSA limitations; benign causes; transient factors | IDENTIFIED_NOT_APPROVED | Limitation wording only |
| S-062-05 | Labcorp test 010322 | Labcorp | Current test page | Assay comparison warning; not absolute evidence | IDENTIFIED_NOT_APPROVED | Limitation wording only |
| S-062-06 | StatPearls, Prostate Specific Antigen | NCBI Bookshelf | 2022-11-10 | Clinical overview; laboratory and biological variation | IDENTIFIED_NOT_APPROVED | Limitation wording only |
| S-062-07 | FDA finasteride label | U.S. FDA | Current label (2026 access) | 5-alpha-reductase inhibitor lowers PSA ~50% | IDENTIFIED_NOT_APPROVED | Limitation wording only |
| S-062-08 | USPSTF prostate cancer screening recommendation | USPSTF | 2018 | Population screening recommendation | IDENTIFIED_NOT_APPROVED | Context only; not used |

**No row in this register is marked `APPROVED`.** The register is a source audit, not a clinical sign-off.

## 6. Consequence for the contract

The result schema must be incapable of carrying a band, ceiling, risk, referral, diagnosis or reference range. The pipeline must force:

```text
clinical_assessment = NOT_AVAILABLE
risk_interpretation = NOT_AVAILABLE
screening_recommendation = NOT_AVAILABLE
velocity_interpretation = NOT_AVAILABLE
reference_range = null
confidence = null
dataQuality = not_assessed
claims_suppressed = 12
```

Any future clinical model requires a new approved source pack and a new cycle; it must not be added by editing this descriptive result.
