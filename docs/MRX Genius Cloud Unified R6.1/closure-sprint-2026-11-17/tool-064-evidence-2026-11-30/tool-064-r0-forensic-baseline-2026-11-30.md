# Tool 064 — R0 forensic baseline (2026-11-30)

Status: READ-ONLY baseline captured before any 064 edit.
Branch at baseline: `feat/tool-064-sperm-production-optimizer`
Baseline commit: `7b58e6fcad66fd753bd0f4dbc0ab1f4e4045019b` (sealed 063 tip)
Source commit after R6.1: `fb13c81bdd5bbdde406df72aa9f9f6a8e243b34e`

## Identity (registry, unchanged)

| Field | Value |
|---|---|
| toolId | `mrx.tool.064-sperm-production-optimizer` |
| slug | `tool-064-sperm-production-optimizer` |
| titleEn | Sperm Production Optimizer |
| titleAr | محسّن إنتاج الحيوانات المنوية |
| category | `reproductive-wellbeing` |
| canonical EN | `/smarttools/reproductive-wellbeing/tool-064-sperm-production-optimizer` |
| canonical AR | `/ar/smarttools/reproductive-wellbeing/tool-064-sperm-production-optimizer` |
| order | 800 |
| access tier | free |

## Pre-change source hashes (blob at baseline commit)

| Path | Bytes | SHA-256 |
|---|---:|---|
| components/tools/tool-064-sperm-production-optimizer.tsx | 10233 | `B0BD665851038298369E3C0D206ED36A8AA198CE6A116DD86C9FDD8E1493B03E` |
| lib/tools/engines/tool-064-sperm-production-optimizer.ts | 1797 | `B1CA14E03B8AFC0CF7FEFB6145C96D5103C367825A37CCB782E877C133B7F3CB` |
| lib/tools/engines/tool-064-sperm-production-optimizer.test.ts | 1457 | `231CDB19E159779ABB589EADCFF492551F121656F1EAF3D6CBE37937524C555C` |
| lib/tools/schemas/tool-064-sperm-production-optimizer.ts | 1175 | `8D49482AA5D3F5385AB95356F7A1C8D33B2615C886B39C8A6C917A68643569AA` |
| lib/tools/adapters/tool-064-sperm-production-optimizer.ts | 3118 | `341A83BD9D6D66135E7CEBB0C65B046076B5DF04A2F510610A85FDBF93C66764` |
| i18n/tool-064-sperm-production-optimizer.json | 1288 | `8EE064009924A4CE4E039F7F916BD02D9FF18C37A436E7CF985A0DE4F37B143E` |
| lib/tools/smartToolsCatalog7.ts | 17486 | `EAC553B5209928A054D37073C14773DEE035B4670AFDAB6826F75B159FD2930A` |
| lib/tools/registry.ts | 107157 | `39891CB920E35838C93F899E6EB6EA5461AC4B1567AB55814957178F74B2F638` |
| lib/tools/r6/manifest.ts | 6103 | `6709C0B0C66B027E275B1369848E6B7F127C119A754674702547996641EFB86B` |
| lib/tools/r6/manifest.test.ts | 2494 | `1B9DEF454B069F1F99F8CE9E02BAAF5B740316B889A3EA42BD8A3347E432850E` |
| components/smarttools/SmartToolsAIExperience.tsx | 1220 | `73299830D708B66B0DB8862CB2F8E1E0F21FC57022E9C139E069689B0AA81684` |
| components/smarttools/SmartToolsAIExperience.test.tsx | 2602 | `A1A2711C51816723EEF38B039FB1F92846B4B3FE7BA6A747DF34B45DE729FFC2` |
| lib/tools/adapters/tool-061-065-batch.test.ts | 3712 | `9FD8F6FA05281581B54D3198FF0DBFB2F43E8A9CA3E79ECC0BF9192C2AFC2115` |

The machine-readable copy is `tool-064-r0-hashes.json`.

## What the baseline code did

- Presented a fertility "recovery score" built from fabricated points: base 30/55/75, +5 for HCG, −10 for age ≥40, +5 for sleep ≥7 hours.
- Treated a 74-day spermatogenesis window as a hard recovery rule and used "early / recovering / recovered" bands.
- Defaulted to 6 months, age 30, 4 training hours and 7 sleep hours, so a personal-looking score appeared before intent.
- Derived recommendations from the score, including waiting, HCG discussion, sleep and a training cap.
- Set confidence 0.8 and a 0–100 reference range without a source.
- Wrote an auto-draft, offered a Bio-Dashboard save and built an AI context from the health result.
- Had no strict contract, no canonical output envelope, no independent pipeline and no 064 GENIUS-12 surface.

## Baseline determination

There is no approved model for spermatogenesis recovery, sperm production, fertility status, an individual timeline, HCG/age/sleep/training effects, a reference range or confidence. The legacy numbers are unaudited and must be retired, not tuned.

R0 result: **PARTIAL / E2 source presence only**. No E3/E4 acceptance is inherited.
