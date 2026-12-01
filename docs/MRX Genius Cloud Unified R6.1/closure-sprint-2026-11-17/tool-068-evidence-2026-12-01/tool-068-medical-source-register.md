# Tool 068 — medical source register

## Source inventory

| ID | Source | Publisher | Year | URL | Scope | Level |
|---|---|---|---|---|---|---|
| self-report-observation-record | Self-reported gynecomastia observation inventory | Tool contract — no clinical authority | none | none | Defines five yes/no observations, optional size and duration; not a validated instrument, examination, staging system, fibrosis measure or decision rule | E1 |

## What is not present

- No approved gynecomastia staging source.
- No approved fibrosis grading source.
- No approved physical-examination protocol.
- No approved population reference range.
- No approved warning or escalation rule.
- No approved prediction, recommendation or confidence source.
- No clinical advisory board sign-off.
- No E4 hosted runtime evidence.
- No E5 release evidence.

## Consequence

The tool may record what the user reports. It may not turn those reports into a stage, grade, fibrosis status, warning, escalation, diagnosis, reference range, confidence, prediction or recommendation. The eight N/A fields and five N/A findings are the visible consequence.

## What would be required to change this

A named clinical source pack, versioned criteria, a defined examination protocol, specialist sign-off and a new evidence review. None exists in this cycle. The current E1 record definition must not be described as clinical validation.

## Evidence levels

- E0: 17 suppressed claims.
- E1: one self-report contract definition with no clinical authority.
- E2: source object present in the contract; no clinical source.
- E3-local: implementation, tests and browser evidence in this package.
- E4: BLOCKED, no hosted runtime evidence.
- E5: NOT RUN, no release action.
