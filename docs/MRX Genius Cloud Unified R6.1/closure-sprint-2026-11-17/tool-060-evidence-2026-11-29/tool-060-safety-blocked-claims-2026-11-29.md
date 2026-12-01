# Tool 060 — Safety and Blocked Claims

- **Tool:** `mrx.tool.060-5-alpha-conversion-calculator`
- **Date:** 2026-11-29
- **Scope:** arithmetic ratio of two measured serum concentrations only
- **Status:** nine claims recorded at E0 and suppressed; no clinical release

## 1. Non-negotiable boundaries

The tool does **not** and must **not**:

1. Estimate DHT from testosterone.
2. Claim to measure 5-alpha-reductase enzyme amount, activity or tissue conversion.
3. Give a dose, cycle, protocol, stack, timing or drug recommendation.
4. Recommend starting, stopping or changing finasteride, dutasteride or any drug.
5. Diagnose, classify, stage or risk-stratify any condition.
6. Predict hair loss, prostate disease, gynecomastia or any outcome.
7. Publish a reference range, threshold, band, target or "normal" value.
8. Emit an efficacy, activity, response or confidence probability.
9. Send laboratory values to an AI model or another service.

## 2. Suppressed claims register

Source: `lib/tools/r6/tool-060-5-alpha-conversion-calculator-contract.ts`.
Every claim has `source: null`, `publisher: null`, `reviewedOn: null`,
`evidenceLevel: 'E0'`, `status: 'PENDING_SPECIALIST_APPROVAL'` and
`suppressed: true`.

| ID | Claim (paraphrased exact text) | Why suppressed |
|---|---|---|
| C-060-01 | Serum total testosterone alone determines in-vivo 5-alpha-reductase conversion | No validated model; measured DHT is required even for a ratio |
| C-060-02 | The DHT/testosterone ratio measures enzyme activity | Ratio is not an activity assay |
| C-060-03 | A fixed 10% conversion factor applies to everyone | No population, assay or uncertainty support |
| C-060-04 | Finasteride/dutasteride suppression can be predicted from these inputs | No drug model; dose advice prohibited |
| C-060-05 | DHT <30 or >85 ng/dL defines suppressed/elevated states | Unsourced thresholds; clinical classification prohibited |
| C-060-06 | The ratio predicts hair loss, prostate disease or any outcome | No outcome evidence; prediction prohibited |
| C-060-07 | The ratio can guide an inhibitor dose, cycle or protocol | Prescribing boundary |
| C-060-08 | In-vivo conversion can be calculated without measured DHT | Contradicts the measured-ratio scope |
| C-060-09 | Different assays/labs do not affect comparability | Assay differences can invalidate comparison |

The claims are shown as suppressed in the safety box and never evaluated by the
engine.

## 3. Prohibited-output scan

Runtime-negative test `lib/tools/r6/tool-060-runtime-negative-coverage.test.ts`
(6 cases) scans production source and visible output for:

- fixed conversion factors;
- inhibitor factors/suppression percentages;
- DHT bands/thresholds;
- `band:`, `score:`, `recommendation`, `dose`, `protocol`;
- `confidence` numeric values;
- `referenceRange` / clinical range;
- `z.any()` / `.passthrough()`;
- seeded/prefilled 800 or 80 values;
- storage, AI client or network transfer.

The scan targets code/output, not documentation prose, so a word such as
"dose" in a prohibition sentence does not create a false failure.

## 4. What the user sees instead

- Result label: **Measured DHT-to-testosterone ratio**.
- Numeric example: **10.00%**, with "(measured DHT ÷ measured total testosterone) × 100".
- In-vivo conversion: **Not available**; reason: no validated model converts two
  serum values into tissue conversion or enzyme activity.
- Clinical assessment: **Not available**; reason: no approved clinical range or
  interpretation (D-C4 / D-CLIN).
- Assay comparability: "Declared same laboratory and assay" or "not established";
  the tool does not verify the declaration.
- Limitations: not enzyme activity, not tissue conversion, not receptor response,
  not a diagnosis/risk/target, no dose/cycle/protocol.

## 5. High-risk inputs and responses

| User situation | Tool response |
|---|---|
| Wants a conversion percentage | Shows the measured ratio and explicit conversion NA |
| Wants a finasteride/dutasteride dose | No dose output; safety copy directs to a qualified clinician |
| Wants to know if DHT is "high" | No band/range; explains that no approved interpretation exists |
| Has different labs/assays | Marks comparability not established; no correction or interpretation |
| Enters zero/negative/huge values | Invalid/out-of-range; no result |
| Pipeline fails | DEGRADED; no fallback estimate |

## 6. Residual risks

1. **Misreading the product name.** "5-Alpha Conversion Calculator" may imply a
   conversion output. Mitigation: subtitle, result label, NA panels, limitations
   and safety box repeat the arithmetic-only scope.
2. **Misreading the ratio as enzyme activity.** Mitigation: explicit sentence in
   the result panel and box 2/7.
3. **Assay mismatch.** The declaration is self-reported and unverified; the tool
   does not correct it. Mitigation: status label and limitation copy.
4. **Shared shell AI panel.** Site-wide AI explainer exists; 060 sends no values
   automatically. See privacy report.
5. **No clinical sign-off.** Any clinical interpretation remains blocked; the
   owner gate is open.

## 7. Escalation rule

If a future request asks for a dose, cycle, protocol, diagnosis, band, range,
efficacy probability or conversion model, the correct response is **not** to
extend this tool silently. It requires a new source pack, D-C4/D-CLIN review,
owner approval and a new atomic ledger. Until then the output remains
`NOT_AVAILABLE`.

## 8. Verdict

**SAFETY PASS FOR THE BOUNDED RATIO — NOT A CLINICAL RELEASE.** Nine unsupported
claims are recorded and suppressed; no prohibited output or recommendation is
present in the implementation.
