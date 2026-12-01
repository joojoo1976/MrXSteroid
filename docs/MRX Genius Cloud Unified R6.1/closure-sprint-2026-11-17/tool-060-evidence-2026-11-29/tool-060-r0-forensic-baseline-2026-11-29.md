# Tool 060 — R0 Read-Only Forensic Baseline

- **Tool:** `mrx.tool.060-5-alpha-conversion-calculator`
- **Slug:** `tool-060-5-alpha-conversion-calculator`
- **Category:** `pharmacokinetics`
- **Version in registry:** `1.0.0`
- **Access tier:** `free`
- **Registry order:** 760
- **EN route:** `/smarttools/pharmacokinetics/tool-060-5-alpha-conversion-calculator`
- **AR route:** `/ar/smarttools/pharmacokinetics/tool-060-5-alpha-conversion-calculator`
- **Repository:** `E:\MrXSteroid-main`
- **Branch:** `main`
- **HEAD at R0:** `f6bc970fc1084e276ba29d703c4af9aca08b3a53`
- **HEAD subject:** `test: cover checkout region synchronization` (George Mourice, 2026-11-28 04:29:44 +0200)
- **Working tree at R0:** 473 dirty entries: 139 unstaged, 334 untracked, 0 staged.
- **060-specific diff at R0:** empty. All 060 files were identical to HEAD.
- **Audit type:** read-only. No production file was modified while collecting this baseline.

> This baseline was captured before the Tool 060 mutations. It records the tree
> that existed at the start of the cycle; it does not claim that tree still
> exists after implementation.

## 1. Registry identity (source-observed)

Source: `lib/tools/registry.ts` line 101.

| Property | Baseline value |
|---|---|
| toolId | `mrx.tool.060-5-alpha-conversion-calculator` |
| slug | `tool-060-5-alpha-conversion-calculator` |
| version | `1.0.0` |
| category | `pharmacokinetics` |
| route | `/smarttools/pharmacokinetics/tool-060-5-alpha-conversion-calculator` |
| accessTier | `free` |
| order | 760 |
| page constant | `Page.FIVE_ALPHA_CONVERSION_CALCULATOR` |
| stackStatus | `layered` |

No identity, route, version, category or access-tier change is permitted in this
cycle.

## 2. Baseline 060 file inventory and SHA-256

| File | SHA-256 (baseline) |
|---|---|
| `lib/tools/engines/tool-060-5-alpha-conversion-calculator.ts` | `1120177D4E6DB7DF294D52BE0147C435D583A738945927E8108F0BB05BF375E1` |
| `lib/tools/engines/tool-060-5-alpha-conversion-calculator.test.ts` | `EA0057B818A7F14ACE87EFEA954A72C23116D772BCE4B3A3FF8479D3B99F9C5A` |
| `lib/tools/schemas/tool-060-5-alpha-conversion-calculator.ts` | `E34B2F29DB3C33F00C31341CCD570AA5677308AB1CC6E2F2330ED6B4BE900510` |
| `lib/tools/adapters/tool-060-5-alpha-conversion-calculator.ts` | `54A63D528B013DD026B05228A98498CEB03D5B376F243126625D0E7915248BA5` |
| `components/tools/tool-060-5-alpha-conversion-calculator.tsx` | `944DF21051C0F180ED3049A8F1C271D6EA7AFCA6950B5B4B73BF31F1ED806F79` |
| `i18n/tool-060-5-alpha-conversion-calculator.json` | `5A19245EE8B20A1A2628527DF31DA8908CE4BCA0831DF7DCBA144151F0386C93` |
| `lib/tools/adapters/tool-056-060-batch.test.ts` | `094ADFDBB7734FEC14B0E14FCF09C6E88E622CC426CCB14CF5E78860D418EFEF` |
| `lib/tools/r6/manifest.ts` | `1C1A27838460E1E47F5D4592F47BC7EE38CFF2DE8763D30DD0432DFE91167D18` |
| `lib/tools/registry.ts` | `39891CB920E35838C93F899E6EB6EA5461AC4B1567AB55814957178F74B2F638` |
| `app/smarttools/tool-060-5-alpha-conversion-calculator/page.tsx` | `691DC264CCBE61DD0493C6077480C3A91E42CE80C3C3B6EE13545025BC677693` |

The baseline did **not** contain:

- `components/tools/tool-060-5-alpha-conversion-calculator.genius.tsx`;
- any `lib/tools/r6/tool-060-*` contract, pipeline or test;
- any 060 component test, i18n test or runtime-negative test;
- a registered 060 slug in `R6_EXEMPT_SLUGS`.

The flat route file at `app/smarttools/tool-060-5-alpha-conversion-calculator/page.tsx`
is a `permanentRedirect` to the hierarchical canonical route. It is a legacy
redirect, not the product page.

## 3. Baseline defects confirmed in source

1. **Unsupported conversion model.** The engine used a fixed
   `BASELINE_FACTOR = 0.1` and fixed inhibitor factors `0.05`, `0.03`,
   `0.01` to calculate `dht_estimate_ng_dl = testosterone × factor`. The source
   comment calls this “documented ~10% 5-alpha conversion share”, but no
   population, assay, study, model form or uncertainty is identified. A single
   serum testosterone value cannot determine in-vivo 5-alpha conversion.
2. **Invented clinician-facing bands.** The engine classified the estimate as
   `suppressed-dht`, `normal-range` or `elevated-dht` using thresholds 30 and
   85 ng/dL. No approved reference range or clinical source was attached.
3. **Medication protocol surface.** The input enumeration named
   `finasteride_1mg`, `finasteride_5mg` and `dutasteride_0.5mg` and the i18n
   labels displayed daily dosing. This turns a calculator into a drug/dose
   selector, which is outside the permitted scope of this cycle.
4. **Fabricated confidence and range.** The adapter returned
   `confidence = 0.8` (manual) or `0.7` and
   `referenceRange = { low: 30, high: 85, source: 'published adult-male DHT educational range' }`.
   The range source is a string, not an identified publication.
5. **Pre-filled inputs.** The component initialized testosterone to `800` and
   inhibitor to `none`, so a first-time visitor saw a result without entering
   data.
6. **Automatic persistence.** The component auto-drafted and committed a
   Bio-Dashboard snapshot, including `1970-01-01T00:00:00.000Z` as a synthetic
   timestamp.
7. **AI context and raw JSON.** The component built AI context and exposed
   `JSON.stringify` output rather than a typed user report.
8. **Non-strict schema.** `keyFindings`, `provenance` and `seoLinks` were
   `z.any()`; the object schemas were not `.strict()`.
9. **No guarded pipeline.** The component called the engine and adapter directly;
   there was no typed result validation, no error union and no `DEGRADED` state.
10. **Accessibility gaps.** No `<main>`, no live result region, no
    `aria-invalid`/`aria-describedby`, and no localized field-level errors.
11. **No GENIUS-12 surface.** The forensic audit records `Genius Path: NOT_FOUND`;
    no CORE-5/GENIUS-12 boxes existed.
12. **Forensic audit status.** `TOOL-060-R6.1-FORENSIC-AUDIT.md` records
    `PARTIAL`, 0 requirement-level E3+ rows, no owner acceptance and no
    deployment ID. It is not release evidence.
13. **Historical test expectations.** The only engine test asserted the invented
    factor outputs (800 → 80; 800 at 0.03 → 24; 1000 at 0.01 → 10) and the
    invented bands. Those assertions validate the implementation, not an
    independent source.
14. **Batch test coupling.** `tool-056-060-batch.test.ts` asserts the 060
    estimate `80` and `provenance.unit === 'ng/dL'`; only the 060 case may be
    changed in this cycle.

## 4. R5 history and prior requirements

Sources read:

- `docs/MrXSteroid_Genius_Intelligence_V4.0/R5_255_TOOL_DOSSIERS/R5_255_TOOL_DOSSIERS_PHARMACOKINETICS.md`
  (section for tool 060, lines 324–391);
- `docs/MRX Genius Cloud Unified R6.1/smarttools-comprehensive-audit-2026-11-20/individual-tools/TOOL-060-R6.1-FORENSIC-AUDIT.md`;
- `docs/MRX Genius Cloud Unified R6.1/CHRONOLOGICAL-TASK-PIPELINE.md`;
- R6.1 `PROMPT.md`, `SPEC.md`, `ACCEPTANCE_CRITERIA.md`, `R6.1-CLOSURE-LAYER.md`
  (relevant sections);
- current source, tests and i18n.

R5 records five strengths (registered identity, typed two-field schema,
deterministic engine, one test file, 13/13 i18n keys) and five gaps:

1. Formula status NOT RUN; no independent sourced golden case.
2. Raw JSON is the primary output.
3. No what-if surface.
4. AI explainer receives no typed findings.
5. Schema is not strict.

The ten historical proposals P1–P10 are reconciled in
`tool-060-r5-history-reconciliation-2026-11-29.md`. They are proposals, not
automatically binding requirements. The binding R6.1 requirements are derived
from the safety contract, the guarded pipeline, the five UI states, CORE-5,
GENIUS-12, privacy and the acceptance gates.

## 5. Scientific determination before any equation

The name “5-Alpha Conversion Calculator” does **not** establish that a valid
equation exists to compute in-vivo 5-alpha-reductase conversion from a serum
testosterone value. The enzyme converts testosterone to dihydrotestosterone
(DHT) in target tissue. Circulating DHT is influenced by tissue expression,
assay, SHBG, local metabolism and other factors. A serum `DHT / testosterone`
ratio is an arithmetic ratio of two measured concentrations; it is **not** a
measurement of enzyme activity, tissue conversion, receptor activity or
treatment response.

Therefore this cycle adopts the following bounded scope:

- Inputs: measured total testosterone (ng/dL), measured DHT (ng/dL), an optional
  descriptive inhibitor-status context, and an assay-comparability declaration.
- Display both entered values exactly.
- Compute only the arithmetic ratio
  `dht_testosterone_ratio_pct = (dht_ng_dl / testosterone_ng_dl) × 100`,
  rounded to two decimals, when both inputs are valid, positive and in the same
  declared unit.
- Label it **measured DHT-to-testosterone ratio**, never “conversion rate”,
  “enzyme activity” or “5-alpha conversion percentage”.
- `conversion_fraction = NOT_AVAILABLE` with reason
  `NO_VALIDATED_IN_VIVO_CONVERSION_MODEL`.
- `clinical_assessment = NOT_AVAILABLE`; `reference_range = null`.
- No low/normal/high band, no dose, no protocol, no predicted inhibitor effect,
  no efficacy percentage and no confidence score.
- No unit conversion: accept ng/dL only and reject other units rather than
  silently converting across assay systems.

Arithmetic is an E1 identity. The clinical meaning of the ratio is not asserted.
If the assay comparability is different or unknown, the ratio is still shown as
arithmetic but carries `comparability = NOT_ESTABLISHED` and no interpretation.

## 6. Baseline tests and runtime

Baseline focused command:

`npx vitest run lib/tools/engines/tool-060-5-alpha-conversion-calculator.test.ts lib/tools/adapters/tool-056-060-batch.test.ts components/tools/tool-041-060-header-preferences.test.tsx`

Baseline result: **3 files passed, 28 tests passed**. These are E2 implementation
tests; they assert the defective model and do not establish E3 acceptance.

A listener existed on local port 3100 (PID 19144, started 2026-11-27 09:46),
but the 060 request timed out. It is not treated as evidence, and it was not used
for E4 claims.

No deployment ID, live URL, owner acceptance or production runtime evidence
exists for Tool 060.

## 7. Files that must be preserved without modification

- All 056–059 closure reports, ledgers, manifests, history files and SHA tables.
- `lib/tools/registry.ts` identity row for 060 (read-only in this cycle).
- The flat legacy redirect page at
  `app/smarttools/tool-060-5-alpha-conversion-calculator/page.tsx`.
- Unrelated dirty and untracked files in the working tree.
- Any shared contract, registry, manifest or adapter consumer outside the
  minimal 060 change set.

Any shared edit requires a before/after SHA, consumer list, Change Impact Matrix,
regression tests and a final impact report.

## 8. R0 verdict

**R0 COMPLETE — baseline preserved.** Identity and route are asserted from the
registry. The legacy implementation is a medication-oriented estimate with
invented factors, bands, confidence and reference range; it cannot be promoted
to E3. The cycle proceeds to R5 reconciliation, then to a bounded ratio-only
contract with explicit `NOT_AVAILABLE` conversion and clinical outputs.
