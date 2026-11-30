# Tool 064 — EN/AR browser evidence (2026-11-30)

## Run

| Item | Value |
|---|---|
| Generated | `2026-11-30T09:01:57.540Z` |
| Base | `http://localhost:3102` (production `next start`) |
| Browser | Headless Chrome 158 via CDP |
| Snapshots | 14 |
| Screenshots | 14 |
| Network requests | 54 |
| Console errors | 0 |
| Health API requests | 0 |
| Health external requests | 0 |
| Failures | **0** |
| `ok` | **true** |

Raw: `browser-evidence.json`, `browser-capture.log`, `browser-capture.cjs`.

## Route coverage

| Locale | URL | Title | RTL |
|---|---|---|---|
| EN | `/smarttools/reproductive-wellbeing/tool-064-sperm-production-optimizer` | Sperm Production Optimizer | no |
| AR | `/ar/smarttools/reproductive-wellbeing/tool-064-sperm-production-optimizer` | محسّن إنتاج الحيوانات المنوية | yes |

## States exercised

For each locale at 1440 px:

1. **EMPTY** — blank months and sleep; export disabled; 2 fields, 12 boxes.
2. **PARTIAL** — sleep 7 without months; no primary result.
3. **INVALID** — months `-1` / `-١`; localized error; `aria-invalid=true`; no result.
4. **FULL** — months `6` / `٦`; weeks 26.1; blocks 2; remainder 2.1; clinical N/A; reference N/A; confidence NOT ASSESSED; export enabled.
5. **What-if** — 12 months → 52.1 weeks / 4 blocks.
6. **Mobile 390 px** — full and empty; no horizontal overflow.

## Assertions

- Exactly 12 GENIUS boxes and CORE order `c1..c5`.
- Cross links exactly 063 and 065.
- No legacy 40/70/90/95 percent or recovery-months text.
- No undefined text, AI panel, health API request, health external request or storage leak.
- No horizontal overflow at 1440 or 390.
- Arabic page dir is `rtl`; titles and N/A labels are localized.

## Screenshots

`tool-064-en-1440-empty|partial|invalid|full|whatif.png`
`tool-064-ar-1440-empty|partial|invalid|full|whatif.png`
`tool-064-en-390-full|empty.png`
`tool-064-ar-390-full|empty.png`

Visual inspection: EN and AR desktop layouts are readable; mobile stacks cleanly. No clipped heading or horizontal scroll was observed.

## Scope

This is local E3 browser evidence. It does not prove E4 deployment, E5 production monitoring, owner acceptance or release.
