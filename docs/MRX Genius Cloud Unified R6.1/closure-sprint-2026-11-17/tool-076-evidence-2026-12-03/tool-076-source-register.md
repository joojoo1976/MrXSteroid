# Tool 076 — Source Register

**Tool:** `mrx.tool.076-blood-viscosity-calculator`  
**Access date:** 2026-12-03  
**Approved Tool 076 source pack:** **NONE**.

## Register

| ID | Citation | Type | What it can support | What it cannot support |
|---|---|---|---|---|
| S1 | Rosencranz R, Bogen SA. Clinical laboratory measurement of serum, plasma, and blood viscosity. *Pathology Patterns Reviews*. 2006;125(suppl 1):S78–S86. DOI: 10.1309/FFF7U8RRPK26VAPY. PMID: 16830959. https://pubmed.ncbi.nlm.nih.gov/16830959/ | Peer-reviewed review | Specimen separation; method/instrument differences; measurement terminology | Individual prediction from HCT; universal reference range |
| S2 | Valério de Arruda M, Cruz Silva A, Fernandes Galduróz JC, Ferreira Galduróz R. Standardization for obtaining blood viscosity: A systematic review. *European Journal of Haematology*. 2021;106(5):597–605. DOI: 10.1111/ejh.13594. https://doi.org/10.1111/ejh.13594 | Systematic review of 50 articles | 37 °C; shear range 0.1–1000 s⁻¹; heterogeneity of methods; no single BV value | A validated HCT+protein+self-report equation |
| S3 | Nader E, Skinner S, Romana M, et al. Blood rheology: key parameters, impact on blood flow, role in sickle cell disease and effects of exercise. *Frontiers in Physiology*. 2019;10:1329. DOI: 10.3389/fphys.2019.01329. PMCID: PMC6842957. https://pmc.ncbi.nlm.nih.gov/articles/PMC6842957/ | Peer-reviewed review | Non-Newtonian shear-thinning behavior; HCT, plasma viscosity, RBC deformability and aggregation | A cP estimate from HCT alone; one universal normal range |
| S4 | Rosenson RS, McCormick A, Uretz EF. Distribution of blood viscosity values and biochemical correlates in healthy adults. *Clinical Chemistry*. 1996;42(8):1189–1195. DOI: 10.1093/clinchem/42.8.1189. | Healthy-adult measurement study | Method- and shear-specific reference observations; whole blood/plasma/serum values | A universal 3.5–4.5 cP interval; a predictive equation |
| S5 | Bull BS, Chien S, Dormandy JA, et al. Guidelines for measurement of blood viscosity and erythrocyte deformability. *Clinical Hemorheology and Microcirculation*. 1986;6(5):439–453. DOI: 10.3233/CH-1986-6510. | ICSH guidelines | Sample handling, instrument evaluation, method-dependent measurement | A prediction model for an individual |

## Provenance register status

`docs/SMARTTOOLS_SOURCE_PROVENANCE_CROSSWALK.csv` row 86 records:

```text
"mrx.tool.076-blood-viscosity-calculator","tool-076-blood-viscosity-calculator",
"/smarttools/tool-076-blood-viscosity-calculator","Blood Viscosity Calculator",
"false","false","","0","NO_NUMBERED_SOURCE_DOCUMENT_FOUND"
```

No numbered Tool 076 source document exists. The legacy engine cites no source in code. The five sources above are an independent scientific review for this cycle; they are **not** an owner-approved D-C4 source pack.

## Claim boundary

The register supports a descriptive record and a measurement-provenance gate. It does **not** support:

- a synthetic whole-blood cP estimate;
- a relative 0–100 viscosity score;
- normal/borderline/elevated/critical bands;
- protein, hydration or androgen corrections;
- a fixed 3.5–4.5 cP reference range;
- an androgen-derived thrombotic warning;
- diagnosis, treatment, triage or emergency advice.

**Source register verdict:** scientific sources found; **approved clinical model NOT_AVAILABLE**.
