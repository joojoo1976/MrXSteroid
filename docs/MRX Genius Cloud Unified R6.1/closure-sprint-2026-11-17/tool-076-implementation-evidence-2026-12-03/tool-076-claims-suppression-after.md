# Tool 076 — Claims Suppression Matrix (post-waiver)

The descriptive record can echo observations. It cannot produce any of the following claims.

| ID | Suppressed claim | Status | Enforcement |
|---|---|---|---|
| C01 | Estimated viscosity in cP | **SUPPRESSED** | No equation, no estimate field; UI/CSV show NOT_AVAILABLE |
| C02 | Relative viscosity score 0–100 | **SUPPRESSED** | No score field, no score key finding |
| C03 | Normal / borderline / elevated / critical band | **SUPPRESSED** | Band panel is read-only NOT_AVAILABLE |
| C04 | Protein correction of viscosity | **SUPPRESSED** | Total protein echoed; interpretation NOT_AVAILABLE |
| C05 | Hydration correction of viscosity | **SUPPRESSED** | Hydration echoed as self-report; interpretation NOT_AVAILABLE |
| C06 | Androgen correction or thrombotic warning | **SUPPRESSED** | Androgen echoed as self-report; interpretation NOT_AVAILABLE |
| C07 | Thrombotic risk / hyperviscosity probability | **SUPPRESSED** | Risk and probability suppressed, no inference |
| C08 | Confidence value | **SUPPRESSED** | confidence null; dataQuality not_assessed |
| C09 | Fixed 3.5–4.5 cP reference range | **SUPPRESSED** | reference_range null; measured comparison NOT_AVAILABLE |
| C10 | Clinical severity, diagnosis or treatment advice | **SUPPRESSED** | clinical_assessment NOT_AVAILABLE; safety copy points to qualified care only |

**Suppressed claim families:** 10.  
**Result-level suppressed outputs:** 6 fields, each `NOT_AVAILABLE` with reason `NO_VALIDATED_VISCOSITY_MODEL`.  
**Interpretations forced to `NOT_AVAILABLE`:** hematocrit, total protein, hydration, androgen exposure, measured-viscosity comparison and clinical assessment.

The word “calculator” remains only in the preserved product name. The screen subtitle and scope notice state that no viscosity is calculated.
