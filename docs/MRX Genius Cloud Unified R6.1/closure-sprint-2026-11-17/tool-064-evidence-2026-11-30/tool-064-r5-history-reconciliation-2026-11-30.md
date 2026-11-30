# Tool 064 — R5 historical reconciliation (2026-11-30)

## Frozen historical record

| Range | Status | Score |
|---|---|---:|
| 056 | sealed | 73.68% |
| 057–059 | sealed | 94.87% each |
| 060 | sealed | 95.06% |
| 061 | sealed | 96.05% |
| 062 | sealed on its branch | 94.51% |
| 063 | sealed at `7b58e6fc` | 94.25% |

No 056–063 source, score, manifest or evidence file was re-opened, edited or deleted by 064. The 064 denominator is independent: **90 rows, 3 N/A, 87 applicable**.

## Recurring failures found in 056–063

1. A fabricated clinical model is presented as a calculation (056 legacy, 063 legacy, 064 legacy).
2. Personal defaults make a result appear before intent (064: months/age/HCG/training/sleep).
3. Empty fields are coerced to zero or a score.
4. Health input is auto-stored or pushed to a dashboard without consent.
5. AI reads health context without an approved transfer.
6. A score, percentage or reference range is presented without a source or confidence method.
7. A fixed biological window is presented as an individual recovery rule (74 days).
8. Tests validate the fabricated arithmetic instead of the safety boundary.
9. A closure claims E4/E5 from local tests and screenshots.
10. Shared-file edits accidentally carry another tool's work.

## How 064 applies the lessons

| Lesson | 064 control | Evidence |
|---|---|---|
| No fabricated clinical model | Only months × 4.345 and floor(weeks / 12) | engine + contract tests |
| No personal default | blank months and blank sleep | UI EMPTY + browser |
| No empty→zero | blank stays EMPTY/PARTIAL; 0 is a deliberate entry | parser + UI tests |
| No storage | no draft, save, dashboard or AI import | storage spy + source scan |
| No AI transfer | route added to AI suppression | AI test + browser |
| Correct cross-links | 063 hormonal-health; 065 pharmacokinetics | contract + browser |
| No unsourced score | recovery, fertility, stage and effects are null/N/A | schema + pipeline |
| No 74-day rule | twelve-week calendar blocks, explicitly not biological | engine + UI copy |
| Safety-first tests | tests assert absence and rejection | 79-test suite |
| Honest closure | E3-local only; E4/E5/Owner/Release remain gates | closure + open gates |
| Isolated shared edits | six parent-plus-064-only hunks staged | change-impact matrix |

## 063 carry-forward

063 established the descriptive-only pattern: strict schema, guarded pipeline, explicit N/A fields, null confidence/range, 12-box GENIUS, no AI/storage, and independent evidence. 064 adopts the structure but **not** the 063 denominator, sources, arithmetic or wording. 063 remains 94.25% E3-local and NOT RELEASED.
