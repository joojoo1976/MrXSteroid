# Tool 058 — Change Impact Matrix & Before/After SHA-256

Date: 2026-11-28 · HEAD `f6bc970fc1084e276ba29d703c4af9aca08b3a53`

## Scope discipline

- Identity, registry, catalog, category and both routes are unchanged: `lib/tools/registry.ts` still hashes `39891cb920e35838c93f899e6eb6ea5461ac4b1567ab55814957178f74b2f638` (identical to R0), and `app/smarttools/[category]/[tool]/page.tsx` is not modified.
- No database, Supabase, RLS, migration, AI provider, persistence, session or cloud change.
- No commit, push, merge, rebase, deploy, reset, clean or checkout.
- The working tree was already dirty at R0 (416 entries). This cycle's own edits are limited to the 17 files below; unrelated dirty files were read-only and were not fixed or reverted.

## Files changed by this cycle

`absent` means the file did not exist at R0. Shared files show the value left by the 057 cycle (the pre-058 state), verified in `tool-057-before-after-sha256-2026-11-27.md`.

| # | File | Before (SHA-256) | After (SHA-256) | Kind |
|---|---|---|---|---|
| 1 | `lib/tools/engines/tool-058-androgenic-balance-calculator.ts` | `cdae5505351715daf0239f9368127ca8745726df99f0cda95154b65c0e19d06e` | `1561cff7e1efac2bbf948ffe820fc5398b739a7fd2283bff2b0c2393ca674616` | rewritten |
| 2 | `lib/tools/engines/tool-058-androgenic-balance-calculator.test.ts` | `c81218862aafab8482f36828145d7fec7f54ae417e9264f14d5be7d77598b469` | `6dcadb1a700b2522704a90f895a3f69de23b19937e9238d984752a9cc0c76aee` | rewritten |
| 3 | `lib/tools/schemas/tool-058-androgenic-balance-calculator.ts` | `12126b4ecfa80719f98733f8daadbce3ea0326bbd09d60650d9b174836be4ed0` | `d64e6acf6522a19a99581e79f27eb7176bb64b75f0a4261b17a1d5daa580a115` | rewritten |
| 4 | `lib/tools/adapters/tool-058-androgenic-balance-calculator.ts` | `e17d15ce64cbc5a9d36112fedde7e626e4233b28413e4bd18a2f0a2979ebd1e4` | `a90d1942231d253833c7b07f4d57d431d373cc604d5b5b5f03dfb7552f326654` | rewritten |
| 5 | `components/tools/tool-058-androgenic-balance-calculator.tsx` | `5cbbf168a6e69290b4b6440b7744ba947205a5ba7f7abffc438aeef47aad7eab` | `3ee9396c7d5bfa29cd487dab3e34bcba677e9d2140f399cacdfaed7fe6ee5d5d` | rewritten |
| 6 | `i18n/tool-058-androgenic-balance-calculator.json` | `c3bf487c5ed00037360d5545e7ada8c0c87ca36028e79a766fd65df263f08441` | `6fee729d8bffe7fff16f42b1bc6dcb1ba4269cdc588a98df806efdcca9b89db5` | rewritten (10 → 139 keys/locale) |
| 7 | `lib/tools/r6/tool-058-androgenic-balance-calculator-contract.ts` | absent | `51f074067031134333ec5e992d2d164dbefb026d5a4b8c1f78129345102f81a1` | new |
| 8 | `lib/tools/r6/tool-058-androgenic-balance-calculator-contract.test.ts` | absent | `597e3170d7e090b8ecbbca6e819f2604f4e44af8a7725bd959c136b6bcb7fdc1` | new |
| 9 | `lib/tools/r6/tool-058-androgenic-balance-calculator-pipeline.ts` | absent | `3d0cd38fb595f6bc202fd365deb33c1a8abceacf803bf2c0afee678cf0ce6fd7` | new |
| 10 | `lib/tools/r6/tool-058-androgenic-balance-calculator-pipeline.test.ts` | absent | `c572a4deb7efb9f11102c7b408fbcef68b7ecb066653180a8fa1b6667745396d` | new |
| 11 | `components/tools/tool-058-androgenic-balance-calculator.genius.tsx` | absent | `9587a19800c050df5f1516cd7c516512d2a7f066ca8caf90e43a8a23df6f3ca2` | new |
| 12 | `components/tools/tool-058-androgenic-balance-calculator.genius.test.tsx` | absent | `51f8b666d2e9e8c4edff8297747f7f82926df867ee6d8f1ada428659b83d0f57` | new |
| 13 | `components/tools/tool-058-androgenic-balance-calculator.test.tsx` | absent | `a40008ce59439296b3f27405a59295ee1729dd4fca45e2889cb8ebe5fb59c035` | new |
| 14 | `lib/tools/r6/tool-058-i18n.test.ts` | absent | `6da0a058060eb03b9b3230593012f3c34c2d772c87afe64bff77e75a7b0dca15` | new |
| 15 | `lib/tools/r6/tool-058-runtime-negative-coverage.test.ts` | absent | `a7066f62070bbd419c5509123aff9df3dd8d37688af9f7b4bc23566306eba6c0` | new |
| 16 | `lib/tools/r6/manifest.ts` | `93c5a3da15ea3a698c7b2d3c92dc76dda250a75c68ffcc41f771d1f407d3ffc8` | `ac2ae9f7fed2998a262d24fa3190be8e3acc23ed1ffb04553ae959016e254e51` | shared edit: add 058 to `R6_EXEMPT_SLUGS` |
| 17 | `lib/tools/adapters/tool-056-060-batch.test.ts` | `0fe352549a14eaf64977420ccc183d91180a09b2fb5cf4d994cc9e5978244a35` | `a9ac56eedd272f34ce67217cc608a242cf2825f10e43f4ce5faf78f20697d6b5` | shared edit: 058 case now asserts `%`, `NOT_AVAILABLE`, `null` |

## Shared-shell consumer analysis

### `R6_EXEMPT_SLUGS` (`lib/tools/r6/manifest.ts`)

| Consumer | Effect of adding 058 | Regression evidence |
|---|---|---|
| `getR6ManifestEntry()` / `hasOwnBoxes` | The 058 route stops injecting the generic shell boxes and renders its own GENIUS-12 surface, exactly as 054–057 do. Other slugs' entries are untouched; totals stay 268 and indexes stay 1..268. | `manifest.test.ts` 6/6 (268 total, unique 1..268, five frozen tools, 12 boxes) |
| `app/smarttools/[category]/[tool]/page.tsx` | Uses `r6.hasOwnBoxes` to choose the shell/progress variant; no route, param, metadata or identity change. | Route not modified; browser EN/AR 1280/390 captured |
| `R6ToolShell` / `R6Progress` | 058 now supplies its own boxes; no shared component code changed. | `manifest.test.ts` + component/GENIUS tests |

No public export signature, schema, ResultBox or pipeline contract was changed. No other tool's `R6_EXEMPT_SLUGS` membership changed.

### `tool-056-060-batch.test.ts`

| Before | After | Why |
|---|---|---|
| 058 case asserted a fabricated band/confidence shape from the old adapter | Asserts `unit: '%'`, `clinical_assessment: 'NOT_AVAILABLE'`, `reference_range: null`, `confidence: null`, no `dht_band` | The 058 result shape changed by design; the 056, 057, 059 and 060 cases are untouched. |

Test: `tool-056-060-batch.test.ts` 5/5, including the unchanged 056/057/059/060 assertions.

## Regression perimeter

| Perimeter | Command | Result |
|---|---|---|
| 058 focused + shared consumers | 9 files | 71/71 PASS |
| P-03 shared negative coverage | p03 file alone | 37/37 PASS |
| TypeScript | `tsc --noEmit` | 0 errors |
| Lint (sources) | `eslint --max-warnings=0` | 0 errors / 0 warnings |
| Production build | `next build` (isolated copy, identical hashes) | PASS, 505/505 static pages |
| 057 preservation | 35-entry `SHA256SUMS` + 8 source hashes | 0 missing / 0 mismatch |

## Rollback

Revert only the 17 rows above to their Before values (delete the nine `absent` files, restore the six rewrites and the two shared files). Do not touch registry, catalog, routes, other tools or historical evidence. Because the pre-058 shared values are recorded here, rollback does not require `git reset` or `checkout`.