# Tool 075 — R4 UI and Interaction

## States

| State | Trigger | Behaviour |
| --- | --- | --- |
| EMPTY | no fields | Blank inputs, no result, no invented values |
| PARTIAL | only one BP value, or non-BP fields without the BP pair | No result; missing BP is not filled |
| INVALID | malformed, out of range, reversed/equal BP, decimal age | Localized field-level alert; no result |
| FULL | valid BP pair; optional fields validated if present | Arithmetic, category, ratios, N/A panels |
| DEGRADED | pipeline/schema failure | Honest degraded state and schema error |

## Result surface

- AHA/ACC category card, pulse-pressure card and MAP card.
- TC/HDL and TG/HDL cards; each says “not available” until both members exist.
- Unscored age/smoking context.
- Six explicit N/A panels: arterial risk score, stiffness band, lipid interpretation, diagnosis, clinical assessment, emergency determination.
- Five source-scoped limitations and a link to the AHA 2025 source.
- Local CSV download: 25 lines, including N/A rows; no dashboard, database or history write.
- Three manual cross-tool links only.

## GENIUS-12

Twelve boxes in fixed order 1–12. CORE positions are 2, 3, 7, 9 and 12. Boxes 8, 9, 10, 11 and 12 keep the missing score/stiffness/lipid/diagnosis/emergency panels explicit rather than hiding them.

## Accessibility and responsive layout

Every input has a label and help text. Errors use `role="alert"` and `aria-invalid`. The state line is `aria-live="polite"`. The root sets `dir="rtl"` for Arabic and `dir="ltr"` for English. Browser checks at 390 and 1440 px are recorded separately in the browser matrix.
