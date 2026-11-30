# Tool 063 — R0 forensic baseline (2026-11-29)

Status: READ-ONLY baseline captured before any 063 edit.
Branch at baseline: `feat/tool-062-prostate-health-manager`
Baseline commit: `2c87916f70b17cecee4fd1d4a93d3d211c1522ff`
Prior forensic audit HEAD: `37f047a4105d078b22edea2c857bf35aefdbdc7f`
Prior audit file: `docs/MRX Genius Cloud Unified R6.1/smarttools-comprehensive-audit-2026-11-20/individual-tools/TOOL-063-R6.1-FORENSIC-AUDIT.md`

## Identity (registry, unchanged)

| Field | Value |
|---|---|
| toolId | `mrx.tool.063-testicular-suppression-calculator` |
| slug | `tool-063-testicular-suppression-calculator` |
| titleEn | Testicular Suppression Calculator |
| titleAr | حاسبة قمع الخصية |
| category | `hormonal-health` |
| canonical EN | `/smarttools/hormonal-health/tool-063-testicular-suppression-calculator` |
| canonical AR | `/ar/smarttools/hormonal-health/tool-063-testicular-suppression-calculator` |
| order | 790 |
| access tier | free |

## Pre-change source hashes (blob at baseline commit)

| Path | Bytes | SHA-256 |
|---|---:|---|
| components/tools/tool-063-testicular-suppression-calculator.tsx | 9427 | `855CEC293205FDCB99EBA18845F4B9F3165DA1AE765CA8680C9DBA04BD05ECDC` |
| lib/tools/engines/tool-063-testicular-suppression-calculator.ts | 1789 | `EDA7A01878AADB33EF1E29EF0DFD07617ED5C1A359424333BBF9C08A3D0E0D38` |
| lib/tools/engines/tool-063-testicular-suppression-calculator.test.ts | 1433 | `6CBD01D84810C4BC9B24A357F85E5F7FB94602974F8E469E6AFEB966803DD3DF` |
| lib/tools/adapters/tool-063-testicular-suppression-calculator.ts | 3153 | `2D89F93F803E57478233EC9E94408FAB3800DA54E96AB058C9BA30809A2BF1C2` |
| lib/tools/schemas/tool-063-testicular-suppression-calculator.ts | 1100 | `BB0D497FF1551EF6E26BCF632534F810665A6DDFB24B099ABB880DE8494EF66B` |
| i18n/tool-063-testicular-suppression-calculator.json | 1373 | `CFDF73DB8942130D6D0EA03ECDC19252EF36538D311976BE9311E989C5684FE7` |

The component SHA-256 matches the prior forensic audit exactly
(`855CEC…ECDC`), so the audited file is the file replaced in this cycle.

## What the baseline code did

- Defaulted to `12` weeks, `moderate` tier and age `28`; a result appeared before any user intent.
- Applied fabricated suppression percentages: mild `40%`, moderate `70%`, severe `90%`.
- Added `+5%` per eight weeks and clamped at `95%`.
- Derived recovery months from cycle length, tier and age.
- Presented `mild / moderate / severe` as medical tiers without a source.
- Wrote an auto-draft to storage and offered a Bio-Dashboard save.
- Built an AI context from the health result.
- Had no strict contract, no canonical output envelope, no independent pipeline and no 063 GENIUS-12 surface.
- No reference range, confidence, provenance or suppressed-claim ledger was honest: confidence and clinical meaning were implied by the projection.

## Baseline determination

There is no approved suppression-depth model, recovery model, tier model, age
model, PCT protocol, reference range or confidence source in the repository.
The legacy numbers are unaudited and must be retired, not tuned.

R0 result: **PARTIAL / E2 source presence only**. The audited source exists and
was read; no E3/E4 acceptance is inherited from it.
