# Tool 058 — R0 Forensic Baseline (read-only, 2026-11-28)

## Repository state at capture

| Item | Value |
| --- | --- |
| Repo | `E:\MrXSteroid-main` |
| Branch | `main` |
| HEAD | `f6bc970fc1084e276ba29d703c4af9aca08b3a53` |
| Last commit | George Mourice · 2026-11-28 04:29:44 +0200 · `test: cover checkout region synchronization` |
| Working tree | 416 dirty: 296 untracked, 120 modified, 0 staged, 0 deleted |
| Ports | only 3100 listening (external dev server); 3056/3057 not listening |
| 058 worktree status | all seven 058 scope files are **tracked and clean** (no local modification) |

The tree was inspected read-only. Nothing was reset, cleaned, checked out, committed or moved.

## Identity (from source, not memory)

| Item | Value |
| --- | --- |
| Tool ID | `mrx.tool.058-androgenic-balance-calculator` |
| Slug | `tool-058-androgenic-balance-calculator` |
| Name EN / AR | Androgenic Balance Calculator / حاسبة التوازن الأندروجيني |
| Category | `hormonal-health` |
| EN route | `/smarttools/hormonal-health/tool-058-androgenic-balance-calculator` |
| AR route | `/ar/smarttools/hormonal-health/tool-058-androgenic-balance-calculator` |
| Registry | `lib/tools/registry.ts` line 99, version 1.0.0 |
| Catalog | `lib/tools/smartToolsCatalog7.ts` |
| Access tier | from registry (unchanged) |

## Scope files and baseline SHA-256

| File | SHA-256 |
| --- | --- |
| `components/tools/tool-058-androgenic-balance-calculator.tsx` | `5cbbf168a6e69290b4b6440b7744ba947205a5ba7f7abffc438aeef47aad7eab` |
| `i18n/tool-058-androgenic-balance-calculator.json` | `c3bf487c5ed00037360d5545e7ada8c0c87ca36028e79a766fd65df263f08441` |
| `lib/tools/adapters/tool-058-androgenic-balance-calculator.ts` | `e17d15ce64cbc5a9d36112fedde7e626e4233b28413e4bd18a2f0a2979ebd1e4` |
| `lib/tools/engines/tool-058-androgenic-balance-calculator.ts` | `cdae5505351715daf0239f9368127ca8745726df99f0cda95154b65c0e19d06e` |
| `lib/tools/engines/tool-058-androgenic-balance-calculator.test.ts` | `c81218862aafab8482f36828145d7fec7f54ae417e9264f14d5be7d77598b469` |
| `lib/tools/schemas/tool-058-androgenic-balance-calculator.ts` | `12126b4ecfa80719f98733f8daadbce3ea0326bbd09d60650d9b174836be4ed0` |
| `lib/tools/adapters/tool-056-060-batch.test.ts` (shared consumer) | `0fe352549a14eaf64977420ccc183d91180a09b2fb5cf4d994cc9e5978244a35` |
| `lib/tools/registry.ts` (read-only this cycle) | `39891cb920e35838c93f899e6eb6ea5461ac4b1567ab55814957178f74b2f638` |

Pipeline, contract and GENIUS renderer do **not** exist. i18n has 10 keys per locale.

## Observed behaviour and defects (source-read, E2)

| # | Finding | Severity |
| --- | --- | --- |
| D-058-01 | Clinical bands dht-low / balanced / androgenic-dominant and low-e2-context / balanced / e2-dominant are emitted as facts without an approved clinical source (D-CLIN). | critical |
| D-058-02 | Adapter fabricates confidence 0.85 / 0.75 and a referenceRange sourced from a 'documented band (educational)' — neither is approved. | critical |
| D-058-03 | Component pre-fills 60 / 800 / 35 on first load, so a personal-looking result exists before any user input. | high |
| D-058-04 | Component persists drafts and commits Bio-Dashboard snapshots (W18) despite no approval. | high |
| D-058-05 | Component injects fixed timestamps 1970-01-01T00:00:00.000Z. | high |
| D-058-06 | Schema uses z.any() for keyFindings/provenance/seoLinks and the envelope schema is unused. | high |
| D-058-07 | No guarded pipeline, no strict descriptive result, no canonical contract path. | high |
| D-058-08 | No GENIUS-12 / CORE-5 surface; no five UI states. | high |
| D-058-09 | A slider marker is placed on plain number inputs (false marker). | medium |
| D-058-10 | i18n has 10 keys; state, safety, sources, export and box copy absent. | medium |
| D-058-11 | Error text is a raw Zod message in English only. | medium |
| D-058-12 | Ratios are rounded to 1 dp inside the engine, destroying precision before display policy. | medium |
| D-058-13 | E2/T uses x10/T without documenting the pg/mL to ng/dL factor or its percentage basis. | medium |
| D-058-14 | Warnings are raw machine codes. | low |
| D-058-15 | No export, no manual hand-off, no capability contract, no evidence ladder. | medium |

## Arithmetic baseline (hand-verified at R0)

- DHT/T % = `dht_ng_dl / testosterone_ng_dl × 100` (same mass units cancel).
- E2/T % = `(estradiol_pg_ml × 0.1) / testosterone_ng_dl × 100` = `estradiol_pg_ml × 10 / testosterone_ng_dl`.
- Golden: 60 / 800 / 35 → DHT/T **7.5 %**; E2/T **0.4375 %** (display 0.44 %).
- 150 / 500 / 20 → **30 %** and **0.4 %**.

The arithmetic is unit-consistent. What is not defensible is the clinical banding built on top of it.

## Scope decision

- Preserve identity and routes; no registry/catalog change.
- Keep the two ratio facts; remove clinical bands, fabricated confidence and persistence.
- Add strict schema, pipeline, descriptive result, contract, GENIUS-12/CORE-5, full i18n, tests and evidence.
- The shared batch test will be updated for 058 only if the 058 result shape requires it; impact recorded before/after.
