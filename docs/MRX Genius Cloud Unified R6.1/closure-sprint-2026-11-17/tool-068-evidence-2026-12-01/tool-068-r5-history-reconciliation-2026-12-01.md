# Tool 068 — R5 history reconciliation (2026-12-01)

This table reconciles every legacy 068 artifact found at R0. No legacy clinical rule was silently retained. Dispositions are REMOVED, SUPPRESSED, REPLACED or BLANK.

| # | Legacy artifact | Disposition | R6.1 evidence |
|---:|---|---|---|
| 1 | 2 cm early-budding cut-off | SUPPRESSED | C-068-01/C-068-02; no 2 cm output |
| 2 | 12-week progression cut-off | SUPPRESSED | C-068-01/C-068-02; no 12-week output |
| 3 | 8-week moderate-risk cut-off | SUPPRESSED | C-068-04 |
| 4 | 24-week fibrosis cut-off | SUPPRESSED | C-068-03/C-068-05 |
| 5 | progression_stage = none | REMOVED | tissue_stage NOT_AVAILABLE |
| 6 | subclinical-sensitivity stage | SUPPRESSED | C-068-10; no stage |
| 7 | early-budding stage | SUPPRESSED | C-068-01; no stage |
| 8 | progressive-glandular stage | SUPPRESSED | C-068-02; no stage |
| 9 | reversible-early fibrosis | REMOVED | fibrosis_status NOT_AVAILABLE |
| 10 | moderate-risk fibrosis | SUPPRESSED | C-068-04; no grade |
| 11 | established-fibrotic fibrosis | SUPPRESSED | C-068-03/C-068-05 |
| 12 | escalation_needed boolean | REMOVED | escalation NOT_AVAILABLE |
| 13 | warnings array | REMOVED | clinical_warnings NOT_AVAILABLE |
| 14 | prolactin_involved input | REPLACED | reports_known_prolactin_disorder self-report |
| 15 | stage color map | REMOVED | no stage UI |
| 16 | auto-draft saveDraft | REMOVED | no toolLogAdapter import |
| 17 | auto-draft loadDraft | REMOVED | blank start every visit |
| 18 | commitDashboardSnapshot | REMOVED | snapshotType draft only |
| 19 | buildAiContext | REMOVED | AI experience suppressed |
| 20 | fixed 1970 timestamp | REMOVED | runtime ISO timestamp |
| 21 | progression_stage field | REMOVED | strict schema rejects |
| 22 | fibrosis_risk field | REMOVED | strict schema rejects |
| 23 | escalation_needed field | REMOVED | strict schema rejects |
| 24 | confidence 0.8 / 0.7 | SUPPRESSED | confidence null; not_assessed |
| 25 | 0-to-3 stage reference range | SUPPRESSED | reference_range null |
| 26 | 52-week maximum | REPLACED | form bound 0-520 weeks |
| 27 | tenderness default true | BLANK | unanswered on load |
| 28 | lump default false | BLANK | unanswered on load |
| 29 | duration default 2 | BLANK | empty on load |
| 30 | size default empty string | BLANK | empty on load |
| 31 | Result calculated on mount | REPLACED | EMPTY with no result |
| 32 | One implicit active state | REPLACED | EMPTY/PARTIAL/INVALID/FULL/DEGRADED |
| 33 | Silent invalid input | REPLACED | INVALID with localized alert |
| 34 | No partial guidance | REPLACED | PARTIAL state and 0/7 counter |
| 35 | No failure state | REPLACED | DEGRADED with no record/export |
| 36 | No GENIUS boxes | REPLACED | 12 fixed boxes |
| 37 | No N/A section | REPLACED | eight N/A panels plus reasons |
| 38 | No claims register | REPLACED | 17 E0 suppressed claims |
| 39 | z.any output contract | REPLACED | strict observation/result/output schemas |
| 40 | No focused tests/evidence | REPLACED | 45 focused, 38 shared, 20 screenshots |

## Result

The legacy clinical layer is fully removed. The only retained numeric inputs are the user-entered duration and optional lump size, bounded as form limits, not clinical thresholds.
