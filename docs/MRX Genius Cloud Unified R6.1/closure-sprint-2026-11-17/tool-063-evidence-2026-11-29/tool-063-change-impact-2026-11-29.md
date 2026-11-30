# Tool 063 — change-impact matrix (2026-11-29)

Commit: `a071bbd8dc14bbe38f0422d117193484635e3a00`
Branch: `feat/tool-063-testicular-suppression-calculator`
Parent: `2c87916f70b17cecee4fd1d4a93d3d211c1522ff`

## Files changed by this cycle (20)

| Layer | File | Change |
|---|---|---|
| UI | components/tools/tool-063-…tsx | blank-first descriptive UI, 5 states, N/A table, CSV gate |
| UI | components/tools/tool-063-….genius.tsx | new 12-box GENIUS surface |
| UI test | components/tools/tool-063-…test.tsx | new 8-test suite |
| UI test | components/tools/tool-063-….degraded.test.tsx | new forced-failure test |
| i18n | i18n/tool-063-….json | 110 EN + 110 AR keys |
| adapter | lib/tools/adapters/tool-063-….ts | delegates to guarded pipeline |
| engine | lib/tools/engines/tool-063-….ts | arithmetic only, legacy model deleted |
| engine test | lib/tools/engines/tool-063-….test.ts | rewritten 7-test suite |
| schema | lib/tools/schemas/tool-063-….ts | strict descriptive contract |
| schema test | lib/tools/schemas/tool-063-….test.ts | new 10-test suite |
| contract | lib/tools/r6/tool-063-…-contract.ts | new parser/claims/CSV/cross-links |
| contract test | lib/tools/r6/tool-063-…-contract.test.ts | new 13-test suite |
| pipeline | lib/tools/r6/tool-063-…-pipeline.ts | new guarded envelope builder |
| pipeline test | lib/tools/r6/tool-063-…-pipeline.test.ts | new 4-test suite |
| catalog | lib/tools/smartToolsCatalog7.ts | only the 063 description line |
| manifest | lib/tools/r6/manifest.ts | only the 063 exemption |
| manifest test | lib/tools/r6/manifest.test.ts | only the 063 assertion |
| AI wrapper | components/smarttools/SmartToolsAIExperience.tsx | only 063 suppression |
| AI test | components/smarttools/SmartToolsAIExperience.test.tsx | only the 063 case |
| adapter test | lib/tools/adapters/tool-061-065-batch.test.ts | only the 063 expectation |

## Shared-file isolation

The working tree also contains uncommitted 056/060/061 edits from earlier
sessions. They were **not** committed by 063. Each shared file was reconstructed
from the parent commit plus only the 063 transformation, staged, then the
worktree version was restored. The committed diff confirms:

- catalog: one line, the 063 description;
- manifest: three lines, the 063 exemption;
- manifest test: one line, the 063 assertion;
- AI wrapper: 063 added to the suppress list, comment mentions 062/063 only;
- AI test: one 063 `it` block;
- adapter batch: only the 063 `it` block.

No 056–062 source, test, i18n, manifest entry or evidence file was edited.

## Before/after hashes

Full 20-row table: `tool-063-before-after-sha-2026-11-29.csv`.
Machine-readable committed blobs: `source-sha.json`.

New files have `before_bytes = 0` and empty `before_sha256`; replaced files
retain their pre-cycle hash (the component's matches the prior forensic audit).

## Behavioural impact

| Before | After |
|---|---|
| 12 weeks / moderate / age 28 defaults | blank fields, no result |
| 40/70/90% depth, +5% per 8 weeks, 95% cap | no depth, no recovery, N/A |
| recovery months from cycle/tier/age | null |
| auto-draft + Bio-Dashboard + AI context | none |
| loose component-local arithmetic | strict schema + engine + contract + pipeline |
| no 12-box surface | 12 boxes, CORE-5 2/3/7/9/12 |

## Risk

Low technical risk: self-contained tool plus six one-hunk shared edits. The
remaining risk is interpretive (the tool name and self-reported label), not
runtime. External gates are unchanged.
