# Tool 074 — Change Impact Matrix

Baseline: `d0e64696e9921bfc46d6460ad44aaea3c46607cb`. No package, dependency, route ID, category, registry order, database, RLS, migration or environment change.

## Production changes

| File | Change | Why | Blast radius | Verification |
| --- | --- | --- | --- | --- |
| `lib/tools/schemas/tool-074-blood-pressure-tracker.ts` | strict input/observation/result/output; `heart_rate_bpm` removed; N/A literals; 8 claims; 70–240/40–150 | remove coercion, unused health field and `z.any` | Tool 074 only | 10 schema tests |
| `lib/tools/engines/tool-074-blood-pressure-tracker.ts` | deterministic category, MAP, PP only; no free warnings/follow-up emergency flag | one proven scope | Tool 074 only | 5 engine tests |
| `lib/tools/r6/tool-074-blood-pressure-tracker-contract.ts` | **new** empty draft, claims, links, 16-row CSV | typed contract for result/export | Tool 074 only | 10 contract tests |
| `lib/tools/r6/tool-074-blood-pressure-tracker-pipeline.ts` | **new** six guarded stages, full output validation, canonical envelope | no raw engine passthrough | Tool 074 only | 6 pipeline tests |
| `lib/tools/adapters/tool-074-blood-pressure-tracker.ts` | compatibility wrapper over pipeline; throws on failure | preserve adapter import surface | Tool 074 adapter consumers | batch test |
| `components/tools/tool-074-blood-pressure-tracker.tsx` | EMPTY start; two fields; no defaults/draft/DB/AI/history/rating; N/A panels; local CSV; AHA link | remove legacy unsafe behaviours | Tool 074 page | 8 DOM tests; browser |
| `components/tools/tool-074-blood-pressure-tracker.genius.tsx` | **new** 12 fixed GENIUS boxes, CORE-5 at 2,3,7,9,12 | required fixed surface | Tool 074 page | manifest/DOM/browser |
| `i18n/tool-074-blood-pressure-tracker.json` | 98/98 EN/AR rewrite with real newline | complete localized deterministic copy | Tool 074 display only | 6 i18n tests; AR browser |
| `lib/tools/r6/manifest.ts` | add Tool 074 to `R6_EXEMPT_SLUGS` | prevent generic duplicate shell | only Tool 074 slug | 7 manifest tests |
| `components/smarttools/SmartToolsAIExperience.tsx` | exclude Tool 074 and update range comment to 061–074 | no AI health-data surface | only Tool 074 slug | AI shell test |
| `lib/tools/smartToolsCatalog7.ts` | EN/AR description changed from “trend/projection” to one-reading AHA category | remove unsupported claim | catalog card only | catalog tests; browser |
| `app/smarttools/tool-074-blood-pressure-tracker/page.tsx` | unchanged 308 redirect | no broken legacy link | none | route 5/5 |

## Test changes

| File | Change |
| --- | --- |
| `lib/tools/schemas/tool-074-blood-pressure-tracker.test.ts` | **new**, 10 tests |
| `lib/tools/engines/tool-074-blood-pressure-tracker.test.ts` | rewritten, 5 tests |
| `lib/tools/r6/tool-074-blood-pressure-tracker-contract.test.ts` | **new**, 10 tests |
| `lib/tools/r6/tool-074-blood-pressure-tracker-pipeline.test.ts` | **new**, 6 tests |
| `lib/tools/r6/tool-074-blood-pressure-tracker-i18n.test.ts` | **new**, 6 tests |
| `lib/tools/r6/tool-074-blood-pressure-tracker-privacy.test.ts` | **new**, 5 tests |
| `components/tools/tool-074-blood-pressure-tracker.dom.test.tsx` | rewritten, 8 tests |
| `lib/tools/adapters/tool-071-075-batch.test.ts` | remove retired `heart_rate_bpm`; assert stage-1 and MAP 93.3 |
| `lib/tools/r6/manifest.test.ts` | add Tool 074 containment |
| `components/smarttools/SmartToolsAIExperience.test.tsx` | add Tool 074 no-explainer case |

## Shared surfaces

- **Registry:** unchanged IDs/order/route. Tool 074 stays `layered`.
- **Catalog:** count remains 268; only the Tool 074 description changed.
- **Legacy redirect:** untouched; still 308 to canonical.
- **R6 hidden-shell controls:** 074 is now exempt from the generic surface, so the custom GENIUS/UI is the only one rendered. Tests freeze that exemption.
- **AI shell:** explicit slug exclusion; no global removal for other tools.
- **Database/RLS/migrations:** none added.
- **Dependencies:** none added or removed.
- **Tool 073 and earlier:** no source or evidence file touched.

## Rollback

Reverting the Tool 074 commits restores the previous flat implementation. No data migration, stored rows or external state must be rolled back. The route and registry IDs remain valid. Rollback is a normal revert; no force operation is required.

## Residual impact

The change cannot validate a reading against a cuff, symptoms or repeated measurements. Those remain limitations, not implicit features. E4/E5 and owner gates remain open.
