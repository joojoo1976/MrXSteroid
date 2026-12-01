# Tool 057 — Shared Change Impact Matrix

**Rule:** every change outside the 057-owned files is listed here with its reason, blast radius, regression evidence and rollback.

## 1. `lib/tools/r6/manifest.ts` — add 057 to `R6_EXEMPT_SLUGS`

| Field | Value |
| --- | --- |
| Change | one slug + explanatory comment appended to the exempt set |
| Why | 057 now renders its own GENIUS-12 boxes; without the exemption the generic `R6ToolShell` would duplicate boxes/badges with weaker wording and a wrong CORE-5 taxonomy |
| Blast radius | every published tool's `hasOwnBoxes` flag for 057; the dynamic route stops wrapping 057 in the generic shell |
| Regression | `lib/tools/r6/manifest.test.ts` 6/6; `phase2-manifest.test.ts`; the 21-file shared suite 281/281; `components/tools/tool-041-060-header-preferences.test.tsx` 20/20 |
| Rollback | remove the single slug line; boxes fall back to the generic shell (no data loss) |
| Risk | low; additive to a `Set` |

## 2. `lib/tools/adapters/tool-056-060-batch.test.ts` — 057 case updated

| Field | Value |
| --- | --- |
| Change | import the engine; call `buildFreeTestosteroneOutput(calculateFreeTestosterone(...), OPTS)`; expect `112.4 / 2.25 / NOT_AVAILABLE` instead of `93.1` |
| Why | the old assertion pinned the retired, mathematically wrong model; the adapter now takes an engine result |
| Blast radius | one test in one file; tools 056, 058, 059, 060 untouched |
| Regression | `tool-056-060-batch.test.ts` 5/5 |
| Rollback | restore the old case (would re-pin 93.1 and fail the new engine) |

## 3. `i18n/tool-057-free-testosterone-manager.json` — expanded 9 → 141 keys

| Field | Value |
| --- | --- |
| Change | full EN/AR dictionary for inputs, states, errors, 12 boxes, capability, export |
| Blast radius | only 057 consumers (component + GENIUS + i18n test) |
| Regression | `tool-057-i18n.test.ts` 7/7 (key parity, static-lookup resolution, no English leakage into AR, no band labels); header test |
| Rollback | restore the 9-key file (old component already replaced) |

## 4. 057-owned files replaced

`lib/tools/engines/tool-057-...ts`, `lib/tools/schemas/tool-057-...ts`, `lib/tools/adapters/tool-057-...ts`, `components/tools/tool-057-...tsx`, plus new contract/pipeline/GENIUS/tests. No other module imports the removed symbols (grep of `estimateFreeTestosterone`, `buildFreeTestosteroneProvenance`, `FreeTestosteroneResult['band']` outside 057: none).

## 5. Not touched

- `lib/tools/r6/p03-runtime-negative-coverage.test.ts` (shared P-03 gate): **unchanged**; 057 has its own `tool-057-negative-coverage.test.ts`.
- `components/tools/ResultBoxes.tsx`: **unchanged**. Its legacy `CORE5_IDS` (`C1..C5` = first five legacy boxes) conflicts with the required CORE-5 `[2,3,7,9,12]`; 057 does not use it. This remains a known shared-shell finding for the owner, outside this cycle's scope.
- Tools 054, 055, 056: no file touched; full regression green.
- The 417 unrelated dirty entries: untouched.

## 6. Generated artifact removed

`E:\MrXSteroid-main\.next` was deleted once (verified resolved path) after a failed `next build` left it inconsistent (`prerender-manifest.json` missing) and `next dev` served a 500 error page. `.next` is a generated cache, not tracked source or documentation; the dev server rebuilt it from scratch.
