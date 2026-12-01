# Tool 064 — change-impact matrix (2026-11-30)

Commit: `fb13c81bdd5bbdde406df72aa9f9f6a8e243b34e`
Branch: `feat/tool-064-sperm-production-optimizer`
Parent: `7b58e6fcad66fd753bd0f4dbc0ab1f4e4045019b`
Diff: 20 files, +1,759 / −301; 8 added, 12 modified.

## Files changed

| Layer | File | Change |
|---|---|---|
| UI | components/tools/tool-064-…tsx | blank-first descriptive UI, 5 states, N/A panels, CSV gate |
| UI | components/tools/tool-064-….genius.tsx | new 12-box GENIUS surface |
| UI test | components/tools/tool-064-…test.tsx | new 8-test suite |
| UI test | components/tools/tool-064-….degraded.test.tsx | new forced-failure test |
| i18n | i18n/tool-064-….json | 111 EN + 111 AR keys |
| adapter | lib/tools/adapters/tool-064-….ts | delegates to guarded pipeline |
| engine | lib/tools/engines/tool-064-….ts | arithmetic only, legacy model deleted |
| engine test | lib/tools/engines/tool-064-….test.ts | rewritten 7-test suite |
| schema | lib/tools/schemas/tool-064-….ts | strict descriptive contract |
| schema test | lib/tools/schemas/tool-064-….test.ts | new 10-test suite |
| contract | lib/tools/r6/tool-064-…-contract.ts | parser/claims/CSV/cross-links |
| contract test | lib/tools/r6/tool-064-…-contract.test.ts | new 13-test suite |
| pipeline | lib/tools/r6/tool-064-…-pipeline.ts | guarded envelope builder |
| pipeline test | lib/tools/r6/tool-064-…-pipeline.test.ts | new 5-test suite |
| catalog | lib/tools/smartToolsCatalog7.ts | only 064 description |
| manifest | lib/tools/r6/manifest.ts | only 064 exemption |
| manifest test | lib/tools/r6/manifest.test.ts | only 064 assertion |
| AI wrapper | components/smarttools/SmartToolsAIExperience.tsx | only 064 suppression + comment |
| AI test | components/smarttools/SmartToolsAIExperience.test.tsx | only 064 case |
| adapter batch | lib/tools/adapters/tool-061-065-batch.test.ts | only 064 expectation |

## Shared-file isolation

The worktree contains unrelated 056/060/061 edits. Each of the six shared files was reconstructed from parent `7b58e6fc` plus only the 064 transformation, staged, then the full worktree version was restored. The committed diff confirms:

- catalog: one 064 line;
- manifest: three 064 lines;
- manifest test: one 064 assertion;
- AI wrapper: 064 added; comment 062–064 (parent had 062–063);
- AI test: one 064 `it` block;
- adapter batch: only the 064 `it` block.

No 056–063 source, test, i18n, manifest entry or evidence file was committed or edited.

## Behavioural impact

| Before | After |
|---|---|
| 6 months / age 30 / 4 h / 7 h defaults | blank months and sleep |
| recovery score 85 from 30/55/75 + bonuses | no score, no band |
| 74-day recovery rule | twelve-week calendar blocks |
| HCG/age/sleep/training effects | explicit NOT_AVAILABLE |
| recommendations and urgency | NOT_AVAILABLE |
| confidence 0.8, range 0–100 | null, no range |
| auto-draft + dashboard + AI | none |
| loose component-local arithmetic | strict schema + engine + contract + pipeline |
| no 12-box surface | 12 boxes, CORE-5 2/3/7/9/12 |

## Risk

Low technical risk: self-contained tool plus six one-hunk shared edits. Residual risk is interpretive (tool name "Optimizer"; calendar blocks; optional sleep). External gates are unchanged.

## Hashes

Full before/after table: `tool-064-before-after-sha-2026-11-30.csv`.
Machine-readable committed blobs: `source-sha.json`.
