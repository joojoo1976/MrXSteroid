# Batch 37 Discovery — Tools 077, 078, 079

**Baseline:** `dcc58096ce64c4315efcd080d23e76012bfa4d95`
**Baseline tree:** `a82731387d7452595703a950faf4bb0a763fa214`
**Captured:** 2026-12-03
**Mode:** read-only discovery. No source file was edited, reset, reconstructed or re-implemented in this cycle.

## Scope

| Tool | Batch | Gate required by the R5 plan | This package |
| --- | --- | --- | --- |
| Nitric Oxide Optimizer (`tool-077-nitric-oxide-optimizer`) | B38 | **Batch 37 accepted** | R0 baseline and R5 crosswalk; implementation not authorised |
| Endothelial Health Manager (`tool-078-endothelial-health-manager`) | B38 | **Batch 37 accepted** | R0 baseline and R5 crosswalk; implementation not authorised |
| Fat Metabolism Calculator (`tool-079-fat-metabolism-calculator`) | B18 | **Batch 17 accepted** | Independent R0/R5 discovery; implementation not authorised |

`Batch 37` is the **074/075/076** batch. `Batch 38` is the **077/078/080** batch. The discovery request grouped 077 and 078 with “Batch 37” as their prerequisite; their own acceptance gate is B38, which cannot open until B37 is accepted.

## Pinned Tool 076 facts (not re-derived here)

- 28/28 PASS within the authorised descriptive implementation scope; 47/47 focused tests; 55/55 related regressions; 505/505 build.
- PR #19; merge commit `dcc58096`; Batch 36 remains **BLOCKED**; Tool 076 remains **NOT RELEASED**.
- Tool 076 evidence packages are historical and were not modified by this cycle.

## Bottom line

1. **No tool can start implementation under the canonical pipeline.** Tool 077/078 require B37 acceptance, which is not recorded. Tool 079 requires B17 acceptance, which is neither recorded nor technically closeable in the current tree.
2. **B17 is not complete.** `tool-014-water-retention` has an R6 contract/pipeline, but `tool-236-restaurant-macro-navigator` and `bodyfat` have no R6 contract/pipeline. No Batch 17 acceptance or waiver document exists.
3. **B36 is blocked on an owner decision, not on local code.** Tool 076 has a scoped waiver; 071/072/073 do not. The waiver is not a Batch 36 acceptance.
4. **B37 is blocked because B36 is not accepted.** Tool 076 being implemented does not close B37; 074 and 075 remain unimplemented and unreleased.
5. **All ten R5 proposals per tool are deferred/blocked.** None is marked implemented. The legacy scores, bands, confidence values and clinical output paths are documented as gaps, not accepted behaviour.

## Package contents

| File | Purpose |
| --- | --- |
| `tool-077-r0-crosswalk-2026-12-03.md` | R0 inventory, byte hashes, observed legacy behaviour and gaps |
| `tool-077-r5-crosswalk-2026-12-03.md` | P1–P10 disposition against the descriptive standard |
| `tool-078-r0-crosswalk-2026-12-03.md` | R0 inventory, byte hashes, observed legacy behaviour and gaps |
| `tool-078-r5-crosswalk-2026-12-03.md` | P1–P10 disposition against the descriptive standard |
| `tool-079-r0-discovery-2026-12-03.md` | Independent discovery and the Batch 17 condition |
| `batch37-acceptance-requirements-2026-12-03.md` | B36/B37/B38/B18 gate analysis and dependency graph |
| `owner-decision-request-2026-12-03.md` | Decision options; no decision is assumed |
| `executable-tools-scan-2026-12-03.md` | Which tools, if any, are executable without a blocked gate |
| `tool-079-r5-crosswalk-2026-12-03.md` | P1–P10 disposition for Tool 079 |
| `claims-suppression-2026-12-03.md` | 26 inventoried claims; 0 approved; target dispositions only |
| `test-matrix-2026-12-03.md` | Focused baseline matrix and explicit coverage gaps |
| `source-integrity-2026-12-03.md` | Proof that no source was changed and historical packages were untouched |
| `evidence-index-2026-12-03.md` | Artifact-to-claim map and what evidence is deliberately absent |
| `artifacts/tool-077-r0-hashes.json` | Machine-readable 14-file inventory and 8 verified source copies |
| `artifacts/tool-078-r0-hashes.json` | Machine-readable 14-file inventory and 8 verified source copies |
| `artifacts/tool-079-r0-hashes.json` | Machine-readable 14-file inventory and 8 verified source copies |
| `artifacts/batch37-gate-analysis.json` | Machine-readable gate graph and blocking evidence |
| `artifacts/executable-tools-scan.json` | Machine-readable scan result |
| `artifacts/r0-commands.json` | Exact commands, exit codes and execution location |
| `artifacts/r0-test-summary.json` | Machine-readable test summary and coverage gaps |
| `artifacts/logs/` | Raw baseline test and typecheck logs |
| `SHA256SUMS.txt` | SHA-256 for every package file except itself |

## Source preservation

The 14-file inventory includes the component, engine, engine test, schema, adapter, tool i18n, flat route, registry, categories, catalog, legacy routes, R6 manifest, AI experience and generic route. For each tool, eight byte-identical copies are stored under `artifacts/tool-0xx-r0-source/`; every copy hash is compared with its original in the JSON manifest.

## Explicit non-claims

- Read-only discovery is not implementation, acceptance or release.
- Passing legacy tests do not validate the legacy formulas or clinical claims.
- No E4/E5 evidence, deployment, persistence approval, rating approval or owner acceptance is created by this package.
- No source, test, schema, adapter, route or manifest was changed.
