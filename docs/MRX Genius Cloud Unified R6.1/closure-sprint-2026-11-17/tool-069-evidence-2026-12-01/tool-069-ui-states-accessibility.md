# Tool 069 — UI States and Accessibility

## Five states

| State | Trigger | Result panel |
| --- | --- | --- |
| `EMPTY` | All six fields blank | No result, export disabled, complete count 0/6 |
| `PARTIAL` | Some fields valid, at least one blank | No result, export disabled |
| `INVALID` | Any field fails parsing or bounds | Field-level error, no result |
| `FULL` | All six valid and output built | Six observations + six clinical `NOT_AVAILABLE` outputs |
| `DEGRADED` | Contract is `READY` but no output | Explicit unavailable state, no fabricated values |

## Layout

- Six text inputs (not sliders) with explicit units and entry bounds.
- Two tri-state button groups (`Yes`, `No`, `Not answered`) with `aria-pressed`, no defaults.
- Recorded observations panel echoes the six values exactly.
- Clinical outputs panel shows six `NOT_AVAILABLE` rows, `reference_range`, `confidence`, data quality and reason bullets.
- Seven reason bullets explain the missing models.
- Six safety bullets and five limitations are always visible.
- Local `Export CSV` is enabled only for a complete record.

## GENIUS-12

- 12 boxes in fixed order.
- CORE-5 marks boxes 2, 3, 7, 9 and 12.
- Box 6 (Hepatic Support Score) is explicitly `NOT_AVAILABLE`.
- Renderer reports 6/6 complete observations, 12 boxes and CORE-5 count 5.
- Boxes unavailable due to missing models show `NOT_AVAILABLE` with a reason, not a placeholder score.

## Accessibility

- Each input has a visible label and `aria-describedby` for bounds/error.
- Invalid fields set `aria-invalid`.
- Boolean groups use real buttons and `aria-pressed`.
- The state badge and recorded values are text, not color-only signals.
- RTL is applied through the document direction; the Arabic layout keeps the same reading order and control grouping.
- No keyboard traps, no hidden controls, no auto-advance.

## Privacy

- No `localStorage`, `sessionStorage`, IndexedDB or cookie write from the tool.
- No auto-save or draft persistence.
- No AI panel, dashboard, cloud sync, history or health API call.
- CSV is generated in memory and downloaded locally.

## Screenshot coverage

`screenshots/` contains 20 PNGs: EN/AR × desktop/mobile × EMPTY/PARTIAL/INVALID/FULL, plus 1920px full views and flat-route redirect checks.
