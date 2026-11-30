# Tool 065 — EN/AR browser evidence (2026-12-01)

## Run

| Item | Value |
|---|---|
| Generated | `2026-11-30T09:53:14.361Z` |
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
| EN | `/smarttools/pharmacokinetics/tool-065-aromatase-conversion-calculator` | Aromatase Conversion Calculator | no |
| AR | `/ar/smarttools/pharmacokinetics/tool-065-aromatase-conversion-calculator` | حاسبة التحويل الأروماتي | yes |

## States exercised

For each locale at 1440 px:

1. **EMPTY** — both fields blank; export disabled; 2 fields, 12 boxes; E2/rate/band/clinical N/A.
2. **PARTIAL** — dose 200 only; no primary result; export disabled.
3. **INVALID** — dose `-1` / `-١`; localized error; `aria-invalid=true`; no result.
4. **FULL** — dose 200 / `٢٠٠`, frequency 3 / `٣`; weekly 600 mg; daily 85.7 mg; E2/rate/band/clinical N/A; reference N/A; confidence NOT ASSESSED; export enabled.
5. **What-if** — 700 mg/week → 100 mg/day / 700 mg/week.
6. **Mobile 390 px** — full and empty; no horizontal overflow.

## Assertions

- Exactly 12 GENIUS boxes and CORE order `c1..c5`.
- Cross links exactly 060 and 066.
- No legacy 45 pg/mL, 20/75 band, inhibitor multiplier, body-fat coefficient or confidence text.
- No undefined text, AI panel, health API request, health external request or health storage leak.
- No horizontal overflow at 1440 or 390.
- Arabic page dir is `rtl`; titles and N/A labels are localized.

## Screenshots

`tool-065-en-1440-empty|partial|invalid|full|whatif.png`
`tool-065-ar-1440-empty|partial|invalid|full|whatif.png`
`tool-065-en-390-full|empty.png`
`tool-065-ar-390-full|empty.png`

Visual inspection: EN and AR desktop layouts are readable; mobile stacks cleanly. No clipped heading or horizontal scroll was observed.

## Scope

This is local E3 browser evidence. It does not prove E4 deployment, E5 production monitoring, owner acceptance or release.

