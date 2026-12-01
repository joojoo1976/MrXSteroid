# Tool 067 — shared change impact

Source commit 622f337 contains 20 files: 14 067-owned and 6 shared integration files. No 066 source file and no 056–065 source file is modified.

| Shared file | Change | Why it is necessary | Regression evidence |
|---|---|---|---|
| lib/tools/smartToolsCatalog7.ts | Replaced 067 descriptions only; order 830 and icon Flame unchanged | Remove unsupported ratio language from catalog | manifest/catalog tests; route metadata |
| lib/tools/r6/manifest.ts | Added 067 to R6_EXEMPT_SLUGS with comment | Prevent duplicate shell boxes; page owns 12 | manifest.test; browser 12 boxes |
| lib/tools/r6/manifest.test.ts | Added 067 exemption assertion | Freeze the integration | manifest.test 6/6 |
| lib/tools/adapters/tool-066-070-batch.test.ts | Updated 067 block to pg/mL 6000, quotient 200, N/A, dimensionless | Remove legacy 20/band assertions | batch test 5/5 |
| components/smarttools/SmartToolsAIExperience.tsx | Added 067 to health-tool suppression comment/guard | No AI transfer of health values | AI test 8/8 |
| components/smarttools/SmartToolsAIExperience.test.tsx | Added 067 suppression test | Freeze no-AI behavior | AI test 8/8 |

## Non-changes

- lib/tools/schemas/tool-066-estrogen-sensitivity-manager.ts and the other 066 core files are hash-identical to f47188e.
- Tool 066 evidence directory is not modified by the 067 source commit.
- The 066 route and 066 audit behavior are unchanged.
- No migration, RLS, database, deployment, environment, auth, checkout or payment file is touched.
- The six shared files contain only the 067 integration edit in the staged commit; pre-existing uncommitted changes in the dirty worktree were not included.

## Dirty-worktree discipline

The main worktree had pre-existing uncommitted changes from earlier cycles. The source commit was constructed from 067-only staged blobs and verified in a separate clean worktree at E:\MrXSteroid-worktrees\tool067-verify. This avoids sweeping unrelated work into 067.
