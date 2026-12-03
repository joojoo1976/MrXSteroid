# Missing Evidence and Owner Actions — 2026-12-03

**Baseline:** `e6d03c1917aa1ee988cc8ad1d7d455a57a2833cf`
**Status:** no decision is recorded; every item below is outstanding.

## 1. Missing owner decisions

| ID | Missing decision | Exact owner action | What it would unlock | What it would **not** unlock |
| --- | --- | --- | --- | --- |
| D-1 | Batch 36 acceptance | Record `D-1a`, `D-1b` or `D-1c` with scope, date and signature | **D-1a:** opens B37 | B37 acceptance, B38, any release |
| D-2 | Batch 37 acceptance | Record `D-2a`, `D-2b` or `D-2c` with scope, date and signature | **D-2a:** opens B38 | 077/078 implementation without D-5; release |
| D-3 | Scoped waivers for 077/078 | Record `D-3a`, `D-3b` or `D-3c`; name tool(s), scope, permitted files, evidence standard and date | **D-3a:** limited 077/078 implementation cycle | Batch acceptance, release, Tool 079/080 |
| D-4 | Tool 079 / Batch 17 condition | Record `D-4a`, `D-4b` or `D-4c` with scope and date | **D-4b:** limited 079 cycle | Batch 17 acceptance, Batch 18 opening, release |
| D-5 | Formula authority | For each of 077/078/079, record `D-5a` or `D-5b` with source pack if applicable | Fixes the engine contract | Any gate opening by itself |

## 2. Missing batch evidence

| Batch | Missing evidence | Why it matters |
| --- | --- | --- |
| B36 | Batch-level implementation report | Per-tool packages alone do not satisfy master prompt item 5 |
| B36 | Reviewable Preview | Master prompt item 10 |
| B36 | Open-defect list as a batch | Master prompt item 7 |
| B36 | Explicit owner acceptance | Master prompt item 11 |
| B36 | Batch 35 acceptance record | The R5 prerequisite itself |
| B37 | Batch-level implementation report | Per-tool packages for 074/075 plus a 076 waiver are not a B37 acceptance |
| B37 | Reviewable Preview | No B37 preview evidence exists |
| B37 | Open-defect list as a batch | Not found |
| B37 | Explicit owner acceptance | Not found |
| B38 | Implementation, contracts, pipelines and Preview for 077/078/080 | Only discovery exists |
| B17 | R6 contract/pipeline for `tool-236-restaurant-macro-navigator` | Blocks B17 completion |
| B17 | R6 contract/pipeline for `bodyfat` | Blocks B17 completion |
| B17 | Batch-level implementation report, Preview, defect list and owner acceptance | Blocks B17 acceptance |
| B18 | Implementation and evidence for 079/238/cycle | No B18 implementation |
| B18 | Batch 17 acceptance | Hard prerequisite |

## 3. Missing tool evidence

### Tool 077

- No approved source pack for the NO score, status bands, exercise effect or UVA claim.
- No strict schema (`z.any()` fields, no `.strict()`).
- No typed result/report; raw JSON is displayed.
- No persistence, Bio-Dashboard, AI-consent or cross-tool handoff approval.
- No R6 contract/pipeline, canonical page folder, manifest exemption or own boxes.
- No E4/E5, browser, accessibility, locale or privacy evidence.

### Tool 078

- No approved source pack for the endothelial risk score, band labels or risk points.
- **Unresolved contradiction:** 0–100 result versus 0–25 reference range.
- No strict schema or typed result.
- No persistence, Bio-Dashboard or AI-transfer approval.
- No R6 contract/pipeline, canonical page folder, manifest exemption or own boxes.
- No E4/E5, browser, accessibility, locale or privacy evidence.

### Tool 079

- No approved method/source pack; “Achten FatMax model” is unsourced.
- Age is **hard-coded 28** inside the engine, not a user input.
- 0.1 g/hr and 0.01 RER precision is unsupported.
- No strict schema or typed result.
- No persistence, Bio-Dashboard or AI-transfer approval; 1970 timestamp remains.
- No R6 contract/pipeline, canonical page folder, manifest exemption or own boxes.
- No E4/E5, browser, accessibility, locale or privacy evidence.

## 4. Missing verification tiers

| Tier | Status | Required evidence |
| --- | --- | --- |
| E3-local | Existing legacy baseline only: 4 files / 11 tests PASS; `tsc` exit 0 | New independent implementation tests, strict-contract tests, boundary matrix and golden cases if a source pack is approved |
| E4 deployment/runtime | **Not attempted** | Preview URL, runtime logs, browser matrix, console/network checks |
| E5 independent validation | **Not attempted** | Independent reviewer sign-off on method, claims, boundaries and UI |
| Owner acceptance | **Not recorded** | Dated, signed owner decision naming batches/tools and scope |
| Release | **Not performed** | Release gate evidence and owner release authorisation |

## 5. Required decision format

A valid owner answer must state, at minimum:

1. The decision ID and selected option.
2. The exact tool IDs and batches covered.
3. The permitted scope and files.
4. The evidence standard required before code changes.
5. The constraints that remain in force.
6. The decision owner’s identity and the approval date.
7. An explicit statement that silence, a merged PR or a passing test is not acceptance.

No such signed record exists in the repository at this baseline.

## 6. Missing-evidence summary

| Category | Count |
| --- | ---: |
| Owner decisions | **5** |
| Batch-level evidence items | **14** |
| Tool-level evidence gaps | **18** |
| Verification tiers | **4** |

The counts are counts of distinct listed gaps, not a score. They do not reduce the denominator of any acceptance test and do not permit a partial PASS.
