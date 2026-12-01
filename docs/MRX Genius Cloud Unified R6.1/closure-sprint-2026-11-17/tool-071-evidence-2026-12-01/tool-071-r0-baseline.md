# Tool 071 — R0 Baseline

- Baseline commit: `358922c249a2601b3c1e216559d764b6e5456fba`
- Baseline tree: `016d5feefe6ac54a6eab619932366d07f0b02bdd`
- Baseline branch: `main` (accepted integration line)
- Work branch: `feat/tool-071-antioxidant-manager`
- Captured from `git show 358922c2...:<path>` before any 071 edit.
- Machine-readable copy: `tool-071-r0-hashes.json` plus `artifacts/tool-071-r0-source/`.

## Original files

| File | SHA-256 | Bytes | Lines |
| --- | --- | ---: | ---: |
| `components/tools/tool-071-antioxidant-manager.tsx` | `A6AAC881CF97AEDA285A5E04763AD45CF726071B92F0B6BC6A7DDE1B6A682FB8` | 10,014 | 148 |
| `lib/tools/engines/tool-071-antioxidant-manager.ts` | `3DD011C406AC5EC03BD6098B8B2024D7E1DE7FDF2E735E14B3FE272B901182E1` | 2,569 | 87 |
| `lib/tools/engines/tool-071-antioxidant-manager.test.ts` | `C07C154A07A5F24219950DEB3F22927C310FDC08FDA5E980C287ABD9307A1443` | 1,807 | 47 |
| `lib/tools/schemas/tool-071-antioxidant-manager.ts` | `707B5525F4E599CEC645B706475103E20842554EDCB96722336EA389D9E1087C` | 1,134 | 38 |
| `lib/tools/adapters/tool-071-antioxidant-manager.ts` | `AEF5D7E55B189A60630004AC3E3502825747A1E55515811CF3AD4A38EDFEDA9D` | 3,116 | 89 |
| `i18n/tool-071-antioxidant-manager.json` | `21017DAFE9997C281A99BB2FD9EE41C04971850A19473E3AF6B4DCFC485ABE18` | 1,870 | 28 |
| `app/smarttools/tool-071-antioxidant-manager/page.tsx` | `0869BF7DCD88C53E1DC6964926D4ED45A43A0933C8B3AAD3F25D587777A17D77` | 371 | 9 |

The route page is included for audit completeness; it is a legacy redirect and was not modified by this cycle. The shared dynamic route is `app/smarttools/[category]/[tool]/page.tsx`, not a `[slug]` path.

## Baseline behavior

The R0 implementation returned a 0–100 `antioxidant_defense_score`, a `depleted-defense` / `adequate-defense` / `robust-defense` tier, recommendation strings and warning strings.

It started from a 15-point baseline, added up to 40 points for fruit and vegetable servings (5 points per serving below four, 25 at four to six, 40 at seven or more), 15 points for CoQ10, 15 for vitamin C/E, 15 for zinc/selenium, and subtracted 15 when a high-oxidative lifestyle coincided with fewer than four servings. It clamped to 0–100 and used 40/75 tier boundaries.

Those weights, the 0–100 range, the 40/75 boundaries, the 15-point supplement credits, the 15-point lifestyle penalty and the five-serving/CoQ10 recommendations were product constants. The R5 dossier records the formula status as **NOT RUN** and provides no sourced constant set, independent golden case or clinical validation.

## Why R0 could not be preserved

- No approved antioxidant-defense, nutrient-biomarker, supplement or population source pack exists in the repository.
- The score, tier, weights, range, recommendations and warnings were implementation assumptions with no cited source.
- Self-reported fruit/vegetable servings and supplement use cannot substitute for nutrient biomarker testing or clinical assessment.
- The legacy page also exposed Bio-Dashboard persistence, AI analysis, auto-drafted values and score/tier/recommendation panels; those paths are outside the approved descriptive scope.

The hashes above are the immutable comparison point for the source manifest. No older tool, evidence report or commit was deleted to create this baseline.
