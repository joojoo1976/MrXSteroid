# Tool 059 — Shared Impact Matrix

## 1. Changed shared files

| File | Change | Why 059 needs it | Blast radius | Regression evidence |
|---|---|---|---|---|
| `lib/tools/r6/manifest.ts` | Added `tool-059-androgen-receptor-optimizer` to `R6_EXEMPT_SLUGS` with a comment | 059 renders its own 12 boxes; generic shell would duplicate them | Every R6 shell consumer that asks `hasOwnBoxes` | Loader tests 6/6; build 505/505; focused tests 40/40 |
| `lib/tools/adapters/tool-056-060-batch.test.ts` | Replaced only the 059 assertion block | The old block asserted the retired `score === 90`, `RECEPTOR_SCORE`, unit `score` | 056–060 adapter test file only | Batch test passes; 056/057/058/060 cases untouched |
| `i18n/tool-059-androgen-receptor-optimizer.json` | Replaced 10-key legacy file with 106-key EN/AR file | Typed labels, states, errors, 12 boxes, safety | 059 only (no shared i18n namespace) | i18n test key parity; AR render |

No change to:

- `lib/tools/registry.ts` (identity/routes)
- `lib/tools/contracts.ts`
- `lib/tools/i18nHelper.ts`
- `components/tools/useToolDisplayPreferences.tsx`
- `tailwind.config.js`, global CSS, package manifests, lockfile
- any 056/057/058 source, evidence, Manifest or history SHA

## 2. Consumers checked

| Consumer | Relation to 059 | Result |
|---|---|---|
| Dynamic route `app/smarttools/[slug]` | Resolves component from registry slug | 200 at canonical category route; 308 from bare slug to category |
| `lib/tools/adapters/tool-056-060-batch.test.ts` | Imports adapter | 5/5 cases pass, including 059 |
| `lib/tools/r6/manifest.ts` | Decides generic shell | 059 exempt; 12 custom boxes used |
| R6 loaders | Read catalog/registry, not 059 internals | 6/6 pass |
| 058 surface | Separate component/adapter | Not touched; suite unaffected |
| AI explainer shell | Site-wide component shown below tool | It states no model provider configured; 059 passes no result context |

## 3. Before/after behavior at the boundary

| Surface | Before | After |
|---|---|---|
| Primary output | fabricated 0–100 score | sleep-debt arithmetic + receptor `NOT_AVAILABLE` |
| Example values | pre-filled | all blank |
| Persistence | auto-draft + dashboard commit | none |
| Timestamp | fixed 1970 epoch | runtime ISO metadata only |
| Schema | non-strict, `z.any()` | `.strict()`, typed literals |
| AI context | yes (legacy) | none |
| CSV | raw JSON | typed CSV, user-initiated |
| Neighbour links | route links | route links, manual re-entry label |

## 4. Risk notes

- The 059 component is client-only and reads the shared display preference hook;
  tests render it through `withToolPreferences`, so locale switching is covered.
- The 059 adapter remains exported under its historic function name to avoid
  breaking the shared batch test; it delegates to the same guarded pipeline.
- The manifest edit is additive and scoped to one slug.
- No database, RLS, migration, deploy or paid service was touched.
