# Tool 067 — R0 forensic baseline and pre-write hash revalidation

Date: 2026-12-01
Baseline commit: e8408c2e9c50b5fa00ab113ff119dc39e1b26812 ("docs(tool-065): seal R6.1 evidence (94.25% E3-local)")
Source commit under test: 622f3375259890fc6b0fa49c9ad8fb9ed41ff09d
Branch: feat/tool-067-estrogen-balance-calculator
Baseline is an ancestor of the source commit (git merge-base --is-ancestor exit 0; five commits ahead).

## Identity confirmed

| Item | Value |
|---|---|
| Tool ID | mrx.tool.067-estrogen-balance-calculator |
| Slug | tool-067-estrogen-balance-calculator |
| Category | hormonal-health |
| EN route | /smarttools/hormonal-health/tool-067-estrogen-balance-calculator |
| AR route | /ar/smarttools/hormonal-health/tool-067-estrogen-balance-calculator |
| Component | components/tools/tool-067-estrogen-balance-calculator.tsx |
| Engine | lib/tools/engines/tool-067-estrogen-balance-calculator.ts |
| Schema | lib/tools/schemas/tool-067-estrogen-balance-calculator.ts |
| Adapter | lib/tools/adapters/tool-067-estrogen-balance-calculator.ts |
| i18n | i18n/tool-067-estrogen-balance-calculator.json |
| R6.1 audit | PARTIAL, E2 only, pipeline NOT_FOUND, GENIUS NOT_IMPLEMENTED |

## Pre-write hash comparison

The six legacy 067 files were read from baseline e8408c2 and from the working tree before any write. Every pre-write working hash matched the committed R0 discovery package for Tool 066. No drift was found before editing.

| File | Baseline SHA-256 | Pre-write SHA-256 | Bytes | Drift |
|---|---|---|---|---|
| components/tools/tool-067-estrogen-balance-calculator.tsx | 7CDF12DC233F344EAC4D6DADB0847F88F2DC0DA3468C9BD6ABB1445CF24ADFF2 | 7CDF12DC233F344EAC4D6DADB0847F88F2DC0DA3468C9BD6ABB1445CF24ADFF2 | 8617 | NONE |
| lib/tools/engines/tool-067-estrogen-balance-calculator.ts | FD749F0D18DB2598D1B2D0D42C53331045E9554111B7D3F49C3ECB8A5B359B25 | FD749F0D18DB2598D1B2D0D42C53331045E9554111B7D3F49C3ECB8A5B359B25 | 1623 | NONE |
| lib/tools/engines/tool-067-estrogen-balance-calculator.test.ts | 5D0E09AC3CE1FDE2040094E9202216E5EBDD06736167634F33D7FC84CD01D80D | 5D0E09AC3CE1FDE2040094E9202216E5EBDD06736167634F33D7FC84CD01D80D | 1480 | NONE |
| lib/tools/schemas/tool-067-estrogen-balance-calculator.ts | EF6270EFB09C848960E4107DD8B4A3BD29809E23190813D0B26FDF66DF8E08C5 | EF6270EFB09C848960E4107DD8B4A3BD29809E23190813D0B26FDF66DF8E08C5 | 1027 | NONE |
| lib/tools/adapters/tool-067-estrogen-balance-calculator.ts | 163F11C25B20E247FD0ABDC57BD32AC6953AA14F59401529E5D8B6CC5E23556F | 163F11C25B20E247FD0ABDC57BD32AC6953AA14F59401529E5D8B6CC5E23556F | 2911 | NONE |
| i18n/tool-067-estrogen-balance-calculator.json | E16602EFF23BB12F1899397628042EE76CFD7539C81FB20632B70D08067DBF38 | E16602EFF23BB12F1899397628042EE76CFD7539C81FB20632B70D08067DBF38 | 1008 | NONE |

## Legacy source observed before writing

- The component held 600 ng/dL and 30 pg/mL defaults, auto-created a draft, wrote a dashboard snapshot to localStorage, and passed health values into an AI context object.
- The engine computed Math.round((total_testosterone_ng_dl / estradiol_pg_ml) * 10) / 10, producing 20 for 600/30, and returned balance_band from 14 and 30 plus warnings at E2 < 15 and E2 > 60.
- The schema was non-strict, accepted unvalidated bounds at parse time and used z.any() for the output.
- The adapter emitted confidence 0.85/0.75, referenceRange 14–30, TE2_RATIO and balance findings.
- The i18n file had 7 EN and 7 AR keys and described 14:1–30:1 as a physiological target.
- The forensic audit found E2 source presence only, no pipeline, no GENIUS-12, no original-level E3 proof.

## Disposition

The six legacy files were replaced in source commit 622f337. Their old output model is not retained behind a flag. The resulting 067 implementation has no ratio target, band, warning, reference range, confidence, persistence or AI transfer.
