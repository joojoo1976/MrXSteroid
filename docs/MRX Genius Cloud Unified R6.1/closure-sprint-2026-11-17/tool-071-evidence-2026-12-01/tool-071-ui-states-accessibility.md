# Tool 071 — UI States and Accessibility

## State behavior

| State | Trigger | Result panel | Export |
| --- | --- | --- | --- |
| `EMPTY` | no numeric input, all four booleans unanswered | hidden | disabled |
| `PARTIAL` | 1–4 complete fields, no invalid value | hidden | disabled |
| `INVALID` | malformed, over-precision or out-of-range numeric input | hidden | disabled |
| `READY → FULL` | all five fields valid and guarded output exists | five observations + N/A panels | enabled |
| `READY → DEGRADED` | input valid but guarded output unavailable | hidden | disabled |

The mapping is implemented by `toTool071UiState` and exercised by contract and component tests.

## Accessibility

- The numeric input has a programmatic `label` and an `aria-describedby` help/range line.
- An invalid numeric input sets `aria-invalid="true"` and renders `role="alert"` text.
- Boolean fields use `fieldset`/`legend` groups with `aria-pressed` on each option.
- The page sets `dir="rtl"` for Arabic and `dir="ltr"` for English.
- State and clinical outputs are present as text, not colour alone.
- The export button is a native button with disabled state and an adjacent explanation.
- The GENIUS section has `aria-label` and exactly 12 ordered boxes, five marked as CORE.

## Browser selectors used by evidence

- `[data-r6-state]`: current state.
- `[data-r6-input]`: numeric input.
- `[data-r6-field]`: input group.
- `[data-r6-fruitveg]`, `[data-r6-coq10]`, `[data-r6-vitamin-ce]`, `[data-r6-zinc-selenium]`, `[data-r6-high-oxidative]`: observation echoes.
- `[data-r6-score]`, `[data-r6-tier]`, `[data-r6-recommendations]`, `[data-r6-warnings]`, `[data-r6-clinical]`, `[data-r6-reference]`, `[data-r6-confidence]`: clinical outputs.
- `[data-r6-box]` and `[data-core]`: GENIUS boxes.

## Non-goals

No auto-save, draft restoration, history, dashboard, AI, cloud or health-value transfer exists in any state.
