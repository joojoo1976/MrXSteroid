# Tool 063 — R5 historical reconciliation (2026-11-29)

## Frozen historical record

| Range | Status | Score | Evidence |
|---|---|---:|---|
| 056 | sealed | 73.68% | historical ledger |
| 057–059 | sealed | 94.87% each | historical ledgers |
| 060 | sealed | 95.06% | historical ledger |
| 061 | sealed | 96.05% | 78 rows / 2 N/A / 76 applicable / 73 PASS / 3 PASS_WITH_GAP |
| 062 | sealed on its branch | 94.51% | 94 rows / 3 N/A / 91 applicable / 86 PASS / 4 BLOCKED / 1 PENDING_OWNER |

No 056–062 file, manifest, score or evidence package was re-opened or edited by
this 063 cycle. The 063 denominator is independent: **90 rows, 3 N/A, 87
applicable**. Historical percentages are never transferred to 063.

## Recurring failures found in 056–062

1. A fabricated clinical model is presented as a calculation (056 legacy, 063 legacy).
2. Personal defaults make a result appear before intent (063: 12 weeks / moderate / age 28).
3. Empty fields are coerced to zero (063 legacy defaults).
4. Health input is auto-stored or pushed to a dashboard without consent (063 legacy).
5. AI reads health context without an approved transfer (063 legacy).
6. Cross-tool links point to the wrong category (the 062 bug fixed in that cycle).
7. A percentage/score is presented without a source, interval or confidence label.
8. Tests validate the fabricated arithmetic instead of the safety boundary.
9. A closure claims E4/E5 from local tests and screenshots.
10. Shared-file edits accidentally carry another tool's work.

## How 063 applies the lessons

| Lesson | 063 control | Evidence |
|---|---|---|
| No fabricated clinical model | Only weeks / 4.345 and floor(weeks / 8) | engine + contract tests |
| No personal default | blank `weeksOnCycle`, `reportedLabel='not_set'` | UI EMPTY test |
| No empty→zero | blank stays EMPTY; a real 0 is a deliberate valid entry | parser + UI tests |
| No storage | no `loadDraft`, `saveDraft`, `commitDashboardSnapshot` | storage spy + source scan |
| No AI transfer | no AI import; route added to AI suppression | AI test |
| Correct cross-links | 062 medical-monitoring; 064 reproductive-wellbeing | contract test |
| No unsourced percentage | null suppression depth; explicit NOT_AVAILABLE | schema + pipeline tests |
| Safety-first tests | 063 tests assert absence and rejection, not fabricated outputs | 77-test suite |
| Honest closure | E3-local only; E4/E5/Owner/Release remain gates | closure + open gates |
| Isolated shared edits | only 063-specific hunks staged later | change-impact matrix |

## 062 carry-forward

062 established the descriptive-only pattern: strict schema, guarded pipeline,
explicit N/A fields, null confidence/range, 12-box GENIUS, no AI/storage, and
independent evidence. 063 adopts the structure but **not** the 062 denominator,
score, sources or clinical wording. 062 remains 94.51% E3-local and NOT RELEASED.
