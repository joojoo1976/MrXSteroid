# Tool 067 — medical and mathematical source register

Date: 2026-12-01
Status: **E1 context only. No clinical model, guideline, assay-specific reference range or owner/specialist approval is established.**

## 1. Arithmetic definitions (not clinical evidence)

| Item | Source | Use |
|---|---|---|
| 1 ng = 1000 pg | SI mass prefix definition | Unit conversion |
| 1 dL = 100 mL | SI volume definition | Unit conversion |
| ng/dL × 10 = pg/mL | 1000 pg / 100 mL | Same-unit conversion |
| Quotient = T pg/mL ÷ E2 pg/mL | Dimensional analysis | Descriptive arithmetic only |

These are mathematical identities, not medical claims. No citation is needed for the arithmetic itself; the unit labels and dimensions are documented in the math report.

## 2. Context-only external review

- Authors: Arthur L. M. Swislocki; Michael L. Eisenberg.
- Title: **A Review on Testosterone: Estradiol Ratio—Does It Matter, How Do You Measure It, and Can You Optimize It?**
- Journal: **The World Journal of Men's Health**, 2025;43(3):453–464.
- DOI: **10.5534/wjmh.240029**.
- PMID: **39344113**.
- PMC: **PMC12257316**.
- URL: https://pmc.ncbi.nlm.nih.gov/articles/PMC12257316/
- Retrieved: 2026-12-01.

Exact quoted findings from the article:

1. "there seems to be a range of apparently beneficial values of the testosterone: estradiol radio at between 10 and 30, calculated as: testosterone in ng/dL/estradiol in pg/mL."
2. "While there is growing awareness of the significance of the testosterone:estradiol ratio, and a sense of a desired range, the optimal value has not yet been determined."
3. "we could find no study exploring the overall relationship of the T:E ratio and health outcomes."

Interpretation for Tool 067:
- The review does **not** establish a 14–30 target, an exact optimal range, a diagnostic threshold, or a treatment rule.
- It reports a tentative 10–30 context band across heterogeneous studies and explicitly leaves the optimal value undetermined.
- Tool 067 therefore does not encode 10–30 either. It displays T and E2 with units and a dimensionless same-unit quotient only.
- This source is recorded as **E1 context**, not E3 clinical validation and not E4 specialist approval.

## 3. Exact legacy range search

Search run 2026-12-01: "14:1" "30:1" testosterone estradiol ratio.

Findings:
- No clinical guideline, systematic review, assay reference or regulatory document supporting **14:1–30:1** as an optimal or reference range was found.
- The top result was a consumer T:E2 calculator, not a source.
- The peer-reviewed review above reports a tentative 10–30 and explicitly says the optimal value is undetermined.
- A 2025 review reporting 10–30 cannot be used to prove an exact 14–30 subset, an upper cutoff of 30, or a lower cutoff of 14.

Conclusion: the legacy 14:1–30:1 threshold, the 14 and 30 cuts, the E2 <15 and >60 warnings, and all balance bands are **unsupported**. They are suppressed, not replaced with a new invented threshold.

## 4. What would be required for E4 clinical promotion

- An owner-approved model with a defined population, assay method, units and specimen timing.
- A guideline or assay-specific reference interval with a retrievable citation and date.
- A clinical reviewer decision (D-CLIN) and, if a claim is made, owner approval.
- Independent validation cases and an approved warning rule.
- None exists in this cycle. Clinical assessment, reference range, warnings, confidence and data quality remain NOT_AVAILABLE / null / not_assessed.

## 5. Claims register

The implementation records **17 suppressed claims** in TOOL_067_CLAIMS (C-067-01 through C-067-17), all status E0 / PENDING_SPECIALIST_APPROVAL. No claim is displayed as an affirmative result. A claim string may appear only in the internal contract or in a safety sentence that negates it.
