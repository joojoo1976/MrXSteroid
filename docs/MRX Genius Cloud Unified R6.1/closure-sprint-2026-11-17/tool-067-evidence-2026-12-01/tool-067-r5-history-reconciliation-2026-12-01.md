# Tool 067 — R5 and original-requirement history reconciliation

Format required by the 067 brief: **Original Requirement → Historical Requirement → Current Code → Evidence → Gap**.

Sources:
- R5 dossier: docs/MrXSteroid_Genius_Intelligence_V4.0/R5_255_TOOL_DOSSIERS/R5_255_TOOL_DOSSIERS_HORMONAL_HEALTH.md lines 784–823.
- R6.1 forensic audit: docs/MRX Genius Cloud Unified R6.1/smarttools-comprehensive-audit-2026-11-20/individual-tools/TOOL-067-R6.1-FORENSIC-AUDIT.md.
- R6.1 prompt and closure layer: docs/MRX Genius Cloud Unified R6.1/closure-sprint-2026-11-17/PROMPT.md and R6.1-CLOSURE-LAYER.md.
- Current source commit 622f3375259890fc6b0fa49c9ad8fb9ed41ff09d.

No historical requirement is silently deleted. Unsupported clinical meaning is explicitly retired and recorded as a suppressed claim.

| # | Original Requirement (R6.1) | Historical Requirement (R5 / legacy) | Current Code (622f337) | Evidence | Gap / disposition |
|---|---|---|---|---|---|
| 01 | Stable tool identity and category | Stable ID mrx.tool.067-estrogen-balance-calculator, Hormonal Health | Catalog and registry identity unchanged; category hormonal-health | Catalog line; manifest tests | None |
| 02 | Canonical EN and AR routes | EN and AR route documented | Route unchanged; AR via /ar rewrite | test-results.json; browser-evidence.json | E4 hosted deployment not run |
| 03 | Deterministic math engine | Inputs 100–3000 ng/dL and 5–250 pg/mL | Same two entry bounds retained as form/data limits, documented non-clinical | Field contract; schema tests | No clinical range claimed |
| 04 | Inputs exactly as reported, no defaults | Legacy UI defaulted 600 and 30 | Both fields start blank; TOOL_067_EMPTY_DRAFT | UI EMPTY test; browser EMPTY | None |
| 05 | Formula must be defined and sourced | Static formula T ng/dL / E2 pg/mL | T pg/mL = T ng/dL × 10; quotient = T pg/mL ÷ E2 pg/mL | Mathematical units report; engine tests | The quotient is not a physiological ratio |
| 06 | Output must state units | Legacy t_to_e2_ratio "ratio" with mixed units | Separate T (ng/dL), E2 (pg/mL), T converted (pg/mL), quotient (dimensionless) | Schema, pipeline, UI; browser FULL | None |
| 07 | No unsupported optimal ratio | Legacy 14:1–30:1 "optimal" | optimal_ratio null; reason NO_APPROVED_PHYSIOLOGICAL_RATIO; 14–30 absent as a target | Schema tests; claims C-067-01/11 | External source does not establish 14–30 |
| 08 | No unsupported balance bands | estrogen-dominant / balanced-optimal / androgen-dominant-low-e2 | balance_classification NOT_AVAILABLE; no band field; no color band | Schema, UI, browser attrs | No approved model |
| 09 | No unsupported low-E2 warning | E2 < 15 warning for joint/cardio risk | clinical_warnings NOT_AVAILABLE; warnings reason | Schema; claims C-067-06 | No approved warning rule |
| 10 | No unsupported high-E2 warning | E2 > 60 warning for monitoring | Same N/A warning path | Schema; claims C-067-07 | No approved warning rule |
| 11 | No clinical diagnosis | Narrative implied balance interpretation | clinical_assessment NOT_AVAILABLE | Pipeline; UI N/A list | D-CLIN blocked |
| 12 | No confidence fabrication | 0.85/0.75 constants | confidence null; dataQuality not_assessed | Schema; provenance; browser | No model or validation study |
| 13 | No reference range fabrication | referenceRange 14–30 | reference_range null | Schema; UI; CSV | No approved range |
| 14 | Show result provenance | No typed provenance | source manual, recordedAt, timezone, originalUnit ng/dL + pg/mL, measurementMethod, confidence null | Pipeline output; test | None |
| 15 | Typed user report, not raw JSON | JSON.stringify output | Four labelled result cards and explicit N/A table | UI tests; screenshots | None |
| 16 | Explain why each number exists | Some narrative | Formula box, quotient note and method text trace every number to input, conversion or quotient | UI; GENIUS box 3 | None |
| 17 | What-if scenario, labelled as arithmetic | No what-if | Hypothetical total T recomputes the same quotient; no prediction | UI test; browser what-if | Not a forecast |
| 18 | Five UI states | Not implemented | EMPTY, PARTIAL, INVALID, FULL, DEGRADED mapped from contract states | 067 tests incl. forced DEGRADED; browser | None |
| 19 | GENIUS-12 fixed order | No boxes | 12 boxes in order, box 2/3/7/9/12 marked CORE | UI test; browser evidence | None |
| 20 | CORE-5 = [2,3,7,9,12] | No marker | data-core c1..c5 exactly on 2,3,7,9,12 | UI test; browser | None |
| 21 | Unavailable boxes show NOT_AVAILABLE with reason | No N/A contract | Balance and clinical boxes explicit NOT_AVAILABLE plus reason | UI; pipeline; schema | None |
| 22 | No duplicate route shell | Audit found no own boxes | R6_EXEMPT_SLUGS includes tool-067 so shell does not add a second set | manifest test; browser 12 boxes | Shared change documented |
| 23 | AR/EN full translation | 7/7 keys only | 111 EN/111 AR keys, RTL, Arabic-Indic digits and Arabic decimal separator | i18n parity; AR UI test; AR browser | No English title fragment in AR |
| 24 | Accessible main and fields | Audit: no main, no ARIA | main element, labels, help/error ids, aria-invalid, role alert, aria-live state | UI tests; browser snapshot | None |
| 25 | Strict input schema | Non-strict input | .strict() rejects extra keys; finite and bounded | Schema tests | None |
| 26 | Strict result and output schemas | z.any() output | Strict result, descriptive and output schemas | Schema tests; pipeline safeParse | None |
| 27 | Guarded pipeline | Pipeline NOT_FOUND | Strict input → engine → result schema → descriptive schema → canonical envelope → output schema | Pipeline tests | None |
| 28 | Canonical ToolOutput envelope | Adapter returned loose envelope | createToolOutput with toolId, slug, timestamps, locale, unit system, access tier, snapshot, result, provenance, findings, SEO links | Pipeline test; isToolOutput | None |
| 29 | Key findings trace values | Ratio/band findings | Nine findings: T, E2, T pg/mL, quotient, five explicit N/A | Pipeline test; browser | None |
| 30 | Capability contract | Not implemented | can/cannot/sources/why/stop/restore/evidence plus seven-dimension assessment | Contract source; capability report | Adaptive/ML/community NOT_AVAILABLE |
| 31 | Suppress unsupported claims | Claims were live constants | 17 claims recorded E0, PENDING_SPECIALIST_APPROVAL, suppressed | Contract tests; safety claims report | Owner/specialist approval absent |
| 32 | Medical source honesty | No source for 14–30 | Source register: arithmetic definitions plus one context-only E1 review; no approved balance model | Medical source register | E4 clinical source pack blocked |
| 33 | No AI transfer of health data | AI context object existed | AI panel suppressed for 067; no AI import or call | AI experience test; browser net | No AI consent path needed |
| 34 | No persistence | Auto-draft and dashboard writes | No localStorage, sessionStorage, draft load/save/clear or snapshot | UI storage test; static scan; browser storage | W18 NOT_AVAILABLE |
| 35 | No history or rating | None approved | No history, rating, trend or community comparison | UI copy; contract | W18/community blocked |
| 36 | Local CSV export only | Snapshot save, no explicit local CSV contract | 20-row local CSV with all N/A fields; no upload | Contract test; UI export enablement | None |
| 37 | Cross-tool links manual only | No cross-tool payload | Links to 066 and 068 with manual-reentry transfer marker | UI test; browser href check | No payload transfer |
| 38 | Mobile and desktop layout | No runtime proof | No horizontal overflow at 390 and 1440 | browser-evidence.json; screenshots | None |
| 39 | Test coverage for all paths | 3 legacy tests asserted 20/bands/warnings | 61 focused tests; 79 clean-tree tests including shared; old assertions removed | test-results.json; logs | Browser is local E3, not E4 |
| 40 | Evidence closure | E2 only, no original proof | This 19-part package, hashes, logs, browser JSON | SHA256SUMS | E4/E5/owner remain external |

## Historical proposals P1–P10

| R5 proposal | Status in 067 | Reason |
|---|---|---|
| P1 formula evidence copilot | PARTIAL / descriptive arithmetic only | Exact arithmetic documented; no clinical formula pack exists |
| P2 boundary and unit coach | PASS | Finite bounds, Arabic digits, localized errors, boundary tests |
| P3 result narrative | PASS | Every number traced; N/A reasons shown |
| P4 what-if | PASS (arithmetic only) | Recomputes quotient; no forecast |
| P5 current-status panel | BLOCKED | No approved balance model or goal range |
| P6 measurement-aware layer | PASS for explicit units | Units are fixed and shown; no false metric/imperial conversion |
| P7 bilingual/RTL contract | PASS E3-local | 111/111 keys, RTL and AR browser |
| P8 visual summary | PASS as accessible cards | No chart implies causation or forecast |
| P9 grounded AI explanation | NOT_AVAILABLE | AI transfer suppressed; no approved explanation path |
| P10 cross-tool handoff | PASS as manual links | No payload crosses; user re-enters |
