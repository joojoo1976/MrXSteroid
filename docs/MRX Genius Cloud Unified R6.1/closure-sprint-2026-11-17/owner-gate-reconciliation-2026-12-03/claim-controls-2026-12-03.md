# Claim Controls — Tools 077, 078 and 079

**Baseline:** `e6d03c1917aa1ee988cc8ad1d7d455a57a2833cf`
**Status:** prohibition rules in force; no claim is approved.

## 1. Prohibition rules

| Rule | Statement | Applies to |
| --- | --- | --- |
| CC-01 | No NO score, endothelial risk score or band classification may be approved without a trusted source, an approved method and independent verification cases | 077, 078 |
| CC-02 | Tool 078 must not present a 0–100 result against a 0–25 reference range; the contradiction must be resolved and documented before any display | 078 |
| CC-03 | The hard-coded age inside the Tool 079 engine must not be treated as a valid input; either an age input is added or the age-dependent computation is removed | 079 |
| CC-04 | No precision such as 0.1 g/hr may be displayed unless the inputs and method demonstrably support it | 079 (and any numeric output) |
| CC-05 | `1970-01-01T00:00:00.000Z` must not be used as a real context time in any AI payload, report or audit record | 077, 078, 079 |
| CC-06 | No auto-save, Bio-Dashboard write or raw JSON exposure may occur without an approved contract and behaviour | 077, 078, 079 |
| CC-07 | `z.any()` and non-strict schemas must not substitute for the required strict contracts | 077, 078, 079 |
| CC-08 | Any claim that cannot be proven remains `NOT_AVAILABLE` or `SUPPRESSED`; it must never be converted into PASS | 077, 078, 079 |
| CC-09 | Reference ranges, confidence values and clinical interpretations must have a source, method, population and date, or be removed | 077, 078, 079 |
| CC-10 | Visual summaries, what-if panels and cross-tool handoffs must not imply forecasting or causality without an approved model | 077, 078, 079 |

## 2. Claim inventory

Full inventory: `batch37-discovery-2026-12-03/claims-suppression-2026-12-03.md`.

| Tool | Claims inventoried | Approved | Pending removal or rework |
| --- | ---: | ---: | ---: |
| 077 | 7 | **0** | 7 |
| 078 | 7 | **0** | 7 |
| 079 | 8 | **0** | 8 |
| Cross-tool | 4 | **0** | 4 |
| **Total** | **26** | **0** | **26** |

## 3. Highest-risk claims

| Claim | Tool | Risk | Required action |
| --- | --- | --- | --- |
| 0–100 NO optimization score and four status bands | 077 | Presents an arbitrary index as a physiological state | Remove or replace with an approved instrument |
| Antiseptic mouthwash “eradicates” oral NO support | 077 | Absolute causal claim | Remove or reword to an observation |
| 0–100 endothelial dysfunction risk score with clinical band names | 078 | Implies cardiovascular diagnosis | Remove; no band names may remain |
| 0–100 result against 0–25 reference range | 078 | Internal contradiction that misleads users | Resolve before any display |
| Fat oxidation point estimate to 0.1 g/hr attributed to “Achten FatMax model” | 079 | False precision plus false attribution | Remove attribution and precision; no point estimate without a method |
| Age fixed at 28 in max-HR estimation | 079 | Wrong for every other user | Add an age field or remove the calculation |
| 20–55 g/hr reference range | 079 | Unsourced normative range | Remove or replace with a sourced range |

## 4. Allowed output vocabulary

Until D-5 is answered, the only defensible output for these tools is:

- an exact echo of the user’s inputs;
- plain descriptive observations that restate those inputs;
- explicit `NOT_AVAILABLE` markers for score, band, reference range, confidence and clinical assessment;
- a limitation statement that the tool is educational and not a measurement;
- `confidence: null` and `reference_range: null` unless a source pack exists.

## 5. Forbidden output

- Any score, index, grade or band derived from arbitrary constants.
- Any numeric rate or ratio presented as a measurement.
- Any statement that the tool measures nitric oxide, endothelial function or fat oxidation.
- Any AI output generated from untyped result context.
- Any persisted history, Bio-Dashboard snapshot or cross-tool transfer.

## 6. Status wording required in any future report

| Situation | Required wording |
| --- | --- |
| No source pack, no implementation | `NOT_AVAILABLE` |
| Claim removed from output by design | `SUPPRESSED` (with reason) |
| Evidence exists only at E3-local | `E3_LOCAL_ONLY` |
| Batch prerequisite unmet | `BLOCKED` |
| Release not authorised | `NOT_RELEASED` |

`PASS`, `ACCEPTED` and `RELEASED` may only be used with evidence that matches the Tool 039 standard, including owner acceptance. None of those conditions exists for 077, 078 or 079.
