# Tool 061 — Change Impact Matrix

## Owned files

| File | Change | Risk | Mitigation |
|---|---|---|---|
| `components/tools/tool-061-hair-loss-tracker.tsx` | Rebuilt as descriptive count/stage UI; removed DHT, banding, draft, AI and dashboard controls | Medium | 11 UI tests, degraded test, EN/AR browser capture |
| `components/tools/tool-061-hair-loss-tracker.genius.tsx` | New 12-box GENIUS surface | Low | component/GENIUS tests and browser boxes=12 |
| `lib/tools/engines/tool-061-hair-loss-tracker.ts` | Arithmetic-only engine; legacy banding retired | Medium | 5 engine tests, pipeline tests, runtime-negative |
| `lib/tools/schemas/tool-061-hair-loss-tracker.ts` | Strict input/result; 3–12 counts, 0..500, stage 1..7; N/A extension | High | schema/pipeline negative tests |
| `lib/tools/adapters/tool-061-hair-loss-tracker.ts` | Thin delegate; old logic removed | Medium | adapter batch test |
| `lib/tools/r6/tool-061-hair-loss-tracker-contract.ts` | Parser, draft, CSV, claims, capability, links | Medium | 10 contract tests |
| `lib/tools/r6/tool-061-hair-loss-tracker-pipeline.ts` | Canonical envelope and N/A mapping | High | 6 pipeline tests, `isToolOutput` |
| `i18n/tool-061-hair-loss-tracker.json` | 137 keys per locale, new descriptive/N/A copy | Medium | parity tests, EN/AR browser |
| 6 new test files | Coverage of engine/contract/pipeline/runtime/i18n/UI | Low | 77-test focused run |

## Shared files

| File | Change | Why necessary | Regression control |
|---|---|---|---|
| `lib/tools/smartToolsCatalog7.ts` | Description changed from DHT-linked to descriptive weekly shed counts; title/status unchanged | Catalog must not advertise a retired clinical claim | registry/catalog tests; exact title unchanged |
| `lib/tools/r6/manifest.ts` | Added `tool-061-hair-loss-tracker` to `R6_EXEMPT_SLUGS` | 061 has its own 12 boxes; prevents generic duplicate boxes | manifest test asserts 061 exemption; browser boxes=12 |
| `lib/tools/r6/manifest.test.ts` | Updated expected title and 061 exemption | Same | passes |
| `lib/tools/adapters/tool-061-065-batch.test.ts` | 061 assertion updated to descriptive envelope | Shared adapter contract | 5 tests pass |
| `components/smarttools/SmartToolsAIExperience.tsx` | Suppress global AI explainer for 061 | 061 has self-reported health counts and no approved AI transfer/control | AIExperience test: 061 absent, 149 retained |
| `components/smarttools/SmartToolsAIExperience.test.tsx` | New 061 negative assertion | Same | 3 tests pass |

## Explicitly unchanged

- `lib/tools/registry.ts` — identity, slug, version, page enum, href, titles, tier, order and `layered` flag unchanged.
- `lib/tools/categories.ts` — `medical-monitoring` mapping unchanged.
- `app/smarttools/[category]/[tool]/page.tsx` — canonical routing unchanged.
- `app/smarttools/tool-061-hair-loss-tracker/page.tsx` — legacy redirect unchanged.
- `components/tools/tool-061-080-header-preferences.test.tsx` — unchanged; 18 tests still pass.
- No package.json/lockfile change, no DB/RLS/migration, no API route, no provider config, no env var.

## Blast radius

Tool 061 is `layered` and has its own component; shell routing is shared but unchanged. The only global behavioural change is suppressing the AI explainer for 061, guarded by a slug condition and tested for 149. No other tool imports the 061 engine, schema, contract or pipeline.

## Historical integrity

Tool 056–060 evidence manifests were checked: 056 17/17, 057 35/35, 058 23/23, 059 42 checked (2 shared-file mismatches), 060 39/39. The 059 mismatches are `lib/tools/adapters/tool-056-060-batch.test.ts` and `lib/tools/r6/manifest.ts`, changed later by 060/061; no 059-owned evidence file was altered, deleted or re-executed.

## Diff size

Tracked diff for 12 modified files: **719 insertions, 302 deletions**. Nine owned files are new. Before/after SHA is in `tool-061-after-sha256-2026-11-29.csv`.
