# Tool 065 — change-impact matrix (2026-12-01)

Commit: `9ff01064a7e93b2f635a0e7d9afc08598499c14e`
Branch: `feat/tool-065-aromatase-conversion`
Parent: `f4d1a105bbc6633e371ac1016e171868cf2b9f6a`
Diff: 20 files, +1,823 / −282; 8 added, 12 modified.

## Files changed

| Layer | File | Change |
|---|---|---|
| UI | components/tools/tool-065-…tsx | blank-first descriptive UI, 5 states, N/A panels, CSV gate |
| UI | components/tools/tool-065-….genius.tsx | new 12-box GENIUS surface |
| UI test | components/tools/tool-065-…test.tsx | new 9-test suite |
| UI test | components/tools/tool-065-….degraded.test.tsx | new forced-failure test |
| i18n | i18n/tool-065-….json | 111 EN + 111 AR keys |
| adapter | lib/tools/adapters/tool-065-….ts | delegates to guarded pipeline |
| engine | lib/tools/engines/tool-065-….ts | arithmetic only, legacy E2 model deleted |
| engine test | lib/tools/engines/tool-065-….test.ts | rewritten 7-test suite |
| schema | lib/tools/schemas/tool-065-….ts | strict descriptive contract |
| schema test | lib/tools/schemas/tool-065-….test.ts | new 10-test suite |
| contract | lib/tools/r6/tool-065-…-contract.ts | parser/claims/CSV/cross-links |
| contract test | lib/tools/r6/tool-065-…-contract.test.ts | new 13-test suite |
| pipeline | lib/tools/r6/tool-065-…-pipeline.ts | guarded envelope builder |
| pipeline test | lib/tools/r6/tool-065-…-pipeline.test.ts | new 5-test suite |
| catalog | lib/tools/smartToolsCatalog7.ts | only 065 description |
| manifest | lib/tools/r6/manifest.ts | only 065 exemption |
| manifest test | lib/tools/r6/manifest.test.ts | only 065 assertion |
| AI wrapper | components/smarttools/SmartToolsAIExperience.tsx | only 065 suppression + comment |
| AI test | components/smarttools/SmartToolsAIExperience.test.tsx | only 065 case |
| adapter batch | lib/tools/adapters/tool-061-065-batch.test.ts | only 065 expectation |

## Shared-file isolation

The worktree contains unrelated 056/060/061 edits. Each of the six shared files was reconstructed from parent `f4d1a10` plus only the 065 transformation, staged, then the full worktree version was restored. The committed diff confirms:

- catalog: one 065 line;
- manifest: three 065 lines;
- manifest test: one 065 assertion;
- AI wrapper: 065 added; comment 062–065 (parent had 062–064);
- AI test: one 065 `it` block;
- adapter batch: only the 065 `it` block.

No 056–064 source, test, i18n, manifest entry or evidence file was committed or edited.

## Behavioural impact

| Before | After |
|---|---|
| default 200 mg/week / 15% body fat / no inhibitor | both fields blank |
| E2 45 pg/mL from a fabricated formula | no E2, no rate, no band |
| anastrozole/letrozole multipliers | no inhibitor field or factor |
| 20/75 bands and >75 action | explicit NOT_AVAILABLE |
| confidence 0.8 / 0.7, range 20–75 | null, no range |
| auto-draft + dashboard + AI | none |
| loose component-local arithmetic | strict schema + engine + contract + pipeline |
| no 12-box surface | 12 boxes, CORE-5 2/3/7/9/12 |

## Risk

Low technical risk: self-contained tool plus six one-hunk shared edits. Residual risk is interpretive (the name implies E2 conversion; weekly exposure may be read as an E2 proxy). External gates are unchanged.

## Hashes

Full before/after table: `tool-065-before-after-sha-2026-12-01.csv`.
Machine-readable committed blobs: `source-sha.json`.

