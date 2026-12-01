# Tool 065 — R0 forensic baseline (2026-12-01)

Status: READ-ONLY baseline captured before any 065 edit.

| Field | Value |
|---|---|
| Branch at baseline | `feat/tool-065-aromatase-conversion` |
| Baseline commit | `f4d1a105bbc6633e371ac1016e171868cf2b9f6a` (sealed 064 tip) |
| Source commit after R6.1 | `9ff01064a7e93b2f635a0e7d9afc08598499c14e` |
| Evidence date | 2026-12-01 |

## Identity (catalog, unchanged registry)

| Field | Value |
|---|---|
| toolId | `mrx.tool.065-aromatase-conversion-calculator` |
| slug | `tool-065-aromatase-conversion-calculator` |
| titleEn | Aromatase Conversion Calculator |
| titleAr | حاسبة التحويل الأروماتي |
| category | `pharmacokinetics` |
| canonical EN | `/smarttools/pharmacokinetics/tool-065-aromatase-conversion-calculator` |
| canonical AR | `/ar/smarttools/pharmacokinetics/tool-065-aromatase-conversion-calculator` |
| order | 810 |
| access tier | free |

## Pre-change source hashes (baseline blob)

| Path | Bytes | SHA-256 |
|---|---:|---|
| components/tools/tool-065-aromatase-conversion-calculator.tsx | 9,393 | `F9336ED139B89A2D522D0FB114F5222CF2257357324B94D0F17C2FF715784A75` |
| lib/tools/engines/tool-065-aromatase-conversion-calculator.ts | 1,559 | `95B462E09EF81050D4C7F6B683E1585FE967F3AAF01509788D2CA8E9C7D1803C` |
| lib/tools/engines/tool-065-aromatase-conversion-calculator.test.ts | 1,314 | `104E379C2E161B887F3976A6AED31DE036F815769C7F7D96445DCBA4C7700D90` |
| lib/tools/schemas/tool-065-aromatase-conversion-calculator.ts | 1,079 | `9DCB5AAA546633E00F7964FA3A2C2F77B5189403107576E8050A1CFCB686F601` |
| lib/tools/adapters/tool-065-aromatase-conversion-calculator.ts | 2,930 | `6F8F07C9FAD305BC5E7211175A8B5B42A87BE531D78441D72A422EE99C7E995E` |
| i18n/tool-065-aromatase-conversion-calculator.json | 1,327 | `55928218F453E4886DF830815FB01750C3A95EBDF4BE4171A557D1CC01909D1C` |
| lib/tools/smartToolsCatalog7.ts | 17,302 | `138DDCBBACE53561F3B0C1166FA39F66845C135EA900155C1F7B9E3A1C87CF56` |
| lib/tools/registry.ts | 107,157 | `39891CB920E35838C93F899E6EB6EA5461AC4B1567AB55814957178F74B2F638` |
| lib/tools/r6/manifest.ts | 5,186 | `404A9607BEBFAFA6FE9FFF99F5677818250DD66C852801ECCDB559D8E53B127D` |
| lib/tools/r6/manifest.test.ts | 2,503 | `A95EC5E739D9EF6B42ACAF26483F88511733735E46004D1491A1782F5308AC40` |
| components/smarttools/SmartToolsAIExperience.tsx | 1,192 | `38FE5BBE1698D64233D6362DD69AEC6FA4549B405076393ADEDE7A411A9E15B9` |
| components/smarttools/SmartToolsAIExperience.test.tsx | 2,645 | `BF9F9E37E3681D6ACD7F70DA467EF8657BA20DF8DD86360C602E619BB1A649C7` |
| lib/tools/adapters/tool-061-065-batch.test.ts | 3,817 | `928C022C61F6971717E39EDE43091FA2A03B3961F2F33B90998286EAC6F914FB` |

Machine-readable copy: `tool-065-r0-hashes.json`.

## What the baseline code did

- Presented a fabricated estradiol estimate: 200 mg/week, 15% body fat and "none" inhibitor produced 45 pg/mL before the user entered anything.
- Applied a body-fat coefficient (`0.15 + body-fat / 200`) and linear dose-to-E2 logic without an approved model.
- Multiplied E2 by 0.75 / 0.5 for anastrozole and 0.35 for letrozole, implying inhibitor dose conversion.
- Labelled 20 and 75 pg/mL as low/high bands and surfaced a 20–75 "normal" range.
- Attached confidence 0.8 (or 0.7 with an inhibitor) and recommendation text for values above 75.
- Offered auto-draft, history, dashboard and AI analysis for a health input.
- Had no strict input/result contract, no descriptor extension, no canonical guarded pipeline and no 065 GENIUS-12 surface.

## Baseline determination

There is no approved model for estradiol estimation, aromatization rate, E2 bands, aromatase-inhibitor effect, body-fat effect, individual response, reference range or confidence. The legacy numbers are unaudited and must be retired, not tuned.

R0 result: **PARTIAL / E2 source presence only**. No E3/E4 acceptance is inherited.

