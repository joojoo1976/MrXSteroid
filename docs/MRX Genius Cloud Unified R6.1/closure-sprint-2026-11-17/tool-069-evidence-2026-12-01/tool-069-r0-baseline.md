# Tool 069 — R0 Baseline

- Baseline commit: `89e0fcc8a34153e32defa563a8879411710dab34`
- Baseline tree: `d47c1a801f53bf8a0998a205d9796c1c5abd10fe`
- Baseline branch: `feat/tool-069-detoxification-optimizer`
- Captured from `git show 89e0fcc8...:<path>` before any 069 edit.

## Original six files

| File | SHA-256 | Bytes | Lines |
| --- | --- | ---: | ---: |
| `components/tools/tool-069-detoxification-optimizer.tsx` | `D8CBBAC1F85CF1EA8BD6000FE9612ACD7DB9C8647E84FD55410CB096655C6154` | 11,351 | 157 |
| `lib/tools/engines/tool-069-detoxification-optimizer.ts` | `37A3DEC4021E5349DD87F72B614FAA13B6054B6683FA2C0641D8C8765D84F2D3` | 3,322 | 111 |
| `lib/tools/engines/tool-069-detoxification-optimizer.test.ts` | `EF921AA1D1F99E96A64AE546D82072A2B0DD9A9D24970ACBF8AF50420B458D0E` | 2,195 | 53 |
| `lib/tools/schemas/tool-069-detoxification-optimizer.ts` | `040ACD074DE27B7C04B9E32416A6DE736C343508D06833C346131F98528F52AC` | 1,277 | 40 |
| `lib/tools/adapters/tool-069-detoxification-optimizer.ts` | `4C103DCC0912C68CE524EA60AB3E0D73B83673D1AF5CEFC0D7113C29F0B8ED1C` | 3,181 | 90 |
| `i18n/tool-069-detoxification-optimizer.json` | `86AB2ABEDD1A6656CDBFFBD44BA24C168B8A78164B6799990D65C5203C8A12A3` | 1,987 | 31 |

## Baseline behavior

The R0 implementation produced a 0–100 hepatic support score from a 20-point baseline plus water, fiber, cruciferous and NAC points, then mapped the score to tiers (below 45, 45–74, 75+), mitigation priorities, alcohol warnings and a confidence value. Those outputs were not backed by any approved hepatic model, source pack or clinical validation in this repository.

## Why R0 could not be preserved

- No approved hepatic/detoxification source pack exists in the repository.
- The score weights, thresholds, reference range and confidence were product assumptions, not validated evidence.
- The legacy UI also offered AI analysis, a Bio-Dashboard snapshot, auto-saved drafts and cloud transfer for health values; those paths are outside the approved descriptive scope.

The baseline hashes above are the immutable comparison point for the source manifest.
