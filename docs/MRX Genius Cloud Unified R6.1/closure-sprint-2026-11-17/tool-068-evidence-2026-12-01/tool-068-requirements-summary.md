# Tool 068 — requirements summary

## Ledger

- File: tool-068-requirements-ledger.csv
- Applicable atomic requirements: 60.
- PASS: 60.
- PASS_WITH_GAP: 0.
- BLOCKED: 0 inside the local 60.
- PENDING_OWNER: 0 inside the local 60.
- N/A: 0 inside the local 60; every atomic row is locally executable.
- Strict score: 100.00% of applicable atomic requirements at E3-local.

## Category counts

| Range | Category | Count | PASS |
|---|---|---:|---:|
| R1 | Identity and routes | 4 | 4 |
| R2 | Architecture | 7 | 7 |
| R3 | UI states | 4 | 4 |
| R4 | Descriptive content | 14 | 14 |
| R5 | GENIUS-12 | 2 | 2 |
| R6 | Claims and evidence | 12 | 12 |
| R7 | Privacy and persistence | 7 | 7 |
| R8 | Integration and quality | 10 | 10 |
| Total | — | 60 | 60 |

## Exclusions

- E4 hosted runtime: BLOCKED, outside the local atomic denominator.
- E5 release: NOT RUN, outside the local atomic denominator.
- Owner acceptance: PENDING, outside the local atomic denominator.
- Clinical model: BLOCKED; the tool intentionally has no clinical model.
- W18 history/adaptive: NOT_AVAILABLE; not implemented.

## Why N/A was not used to inflate the score

Every one of the 60 rows is a locally executable or verifiable R6.1 requirement. No row was marked N/A. The unapproved clinical layers are absent by design and are covered by explicit N/A outputs, suppressed claims and the gate status, not by scoring tricks.

## Evidence discipline

Each row names a document, test, log or browser artifact. The ledger, source manifest and browser report are machine-readable. The score is E3-local only and does not imply E4, E5 or clinical validation.
