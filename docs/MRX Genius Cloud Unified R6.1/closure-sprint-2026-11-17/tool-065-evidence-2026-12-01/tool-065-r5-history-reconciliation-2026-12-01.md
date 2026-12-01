# Tool 065 — R5 historical reconciliation (2026-12-01)

## Frozen historical record

| Range | Status | Score |
|---|---|---:|
| 056 | sealed | 73.68% |
| 057–059 | sealed | 94.87% each |
| 060 | sealed | 95.06% |
| 061 | sealed | 96.05% |
| 062 | sealed | 94.51% |
| 063 | sealed | 94.25% |
| 064 | sealed on `f4d1a10` | 94.25% |

No 056–064 source, score, manifest or evidence file was re-opened, edited or deleted by 065. The 065 denominator is independent: **90 rows, 3 N/A, 87 applicable**.

## Preservation check

All available evidence manifests for 056–064 were re-verified at the 065 baseline:

- **354 manifest entries** checked against their sealed manifests.
- **0 missing** files.
- **352 evidence entries intact**.
- **2 shared-source mismatches**, both expected downstream drift, not 065 edits:
  - `lib/tools/adapters/tool-056-060-batch.test.ts` (sealed in 059, changed by later 060/061 work);
  - `lib/tools/r6/manifest.ts` (sealed in 059, changed by later 060/061/064 exemptions).
- `git diff` under the 056–064 evidence tree against `f4d1a10`: **0 files**.
- 056 deliverable hash mismatch is the same batch-test drift, not an evidence change.

Raw: `historical-056-064-check.json`, `historical-056-064-check.log`.

## Recurring failures found in 056–064

1. A fabricated clinical model is presented as a calculation (065 legacy is a clear example).
2. Personal defaults make a result appear before intent.
3. Empty fields are coerced to zero or a score.
4. Health input is auto-stored or pushed to a dashboard without consent.
5. AI reads health context without an approved transfer.
6. A score, percentage or reference range is presented without a source.
7. A fixed biological threshold is presented as an individual rule.
8. Tests validate fabricated arithmetic instead of the safety boundary.
9. A closure claims E4/E5 from local tests and screenshots.
10. Shared-file edits accidentally carry another tool's work.

## How 065 applies the lessons

| Lesson | 065 control | Evidence |
|---|---|---|
| No fabricated clinical model | Only dose × frequency and weekly ÷ 7 | engine + schema tests |
| No personal default | both fields blank | UI EMPTY + browser |
| No empty→zero | blank stays EMPTY/PARTIAL; zero is outside the range | parser + UI tests |
| No storage | no draft, history, dashboard or AI import | storage spy + source scan |
| No AI transfer | route added to AI suppression | AI test + browser |
| Correct cross-links | 060 pharmacokinetics; 066 hormonal-health | contract + browser hrefs |
| No unsourced score | E2, rate, band, effects and recommendation are null/N/A | schema + pipeline |
| No inhibitor/body-fat factor | no such fields exist | strict schema + UI |
| Safety-first tests | tests assert absence and rejection | 81-test focused suite |
| Honest closure | E3-local only; E4/E5/Owner/Release remain gates | closure + open gates |
| Isolated shared edits | six parent-plus-065-only hunks staged | change-impact matrix |

## 064 carry-forward

064 established a blank-first descriptive pattern with strict contract, guarded pipeline, explicit N/A, null range/confidence, 12-box GENIUS, no AI/storage and isolated shared edits. 065 reuses that architecture but **not** 064's arithmetic, sources, denominator or wording. 064 remains 94.25% E3-local and NOT RELEASED.

