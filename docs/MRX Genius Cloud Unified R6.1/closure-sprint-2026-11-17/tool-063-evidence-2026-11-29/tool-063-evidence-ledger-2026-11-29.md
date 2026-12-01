# Tool 063 — evidence ledger summary (2026-11-29)

Status: E3-local only. NOT RELEASED. E4 NOT RUN. E5 NOT RUN. Owner: PENDING_OWNER.

| Metric | Value |
|---|---:|
| Total rows in independent atomic ledger | 90 |
| Valid N/A | 3 |
| Applicable rows | 87 |
| PASS | 81 |
| PASS_WITH_GAP | 1 |
| BLOCKED | 4 |
| PENDING_OWNER | 1 |
| FAIL | 0 |
| Completion | 100 × 82 / 87 = 94.25% |
| 100% claimed | NO |

## Scope

The authoritative row set is tool-063-atomic-ledger-2026-11-29.md and .csv.
This summary does not replace it and does not add or remove rows.

## Blocked and owner rows

| ID | Gate | Status |
|---|---|---|
| D-12 | D-CLIN clinical model approval | BLOCKED |
| I-10 | D-C4 / D-C5 governance | BLOCKED |
| J-02 | Release decision | BLOCKED |
| J-03 | E4 deployment | BLOCKED |
| J-01 | Owner acceptance | PENDING_OWNER |

## Scoring

PASS_WITH_GAP is counted as passing for the local completion figure, exactly as in the 062 ledger. It is the forced-failure DEGRADED path, proven in jsdom but not naturally triggerable in the production browser. It is not counted as a full PASS in the narrative.

FAIL, BLOCKED and PENDING_OWNER are never counted as PASS. The 94.25% figure is E3-local evidence coverage, not a release decision.

## Evidence integrity

Source blobs are recorded in source-sha.json for commit a071bbd8dc14bbe38f0422d117193484635e3a00. Build ID is qtrdi23GQiTUKos493euD. Browser evidence contains 14 snapshots and 14 screenshots with zero failures.
