# Tool 058 — R5 Dossier & History Consumption (2026-11-28)

Read-only consumption of the R5 material before design. No R5 file was edited.

## Sources read

| Source | Use |
| --- | --- |
| `docs/MrXSteroid_Genius_Intelligence_V4.0/R5_255_TOOL_DOSSIERS/R5_255_TOOL_DOSSIERS_HORMONAL_HEALTH.md` §058 | Purpose, inputs, outputs, R5 gaps, P1–P10 proposals |
| `docs/MrXSteroid_Genius_Intelligence_V4.0/R5_255_TOOL_HISTORY_AND_REQUIREMENTS_TRACEABILITY.md` | Historical requirement and change trail |
| `docs/MRX Genius Cloud Unified R6.1/smarttools-comprehensive-audit-2026-11-20/individual-tools/TOOL-058-R6.1-FORENSIC-AUDIT.md` | Per-tool forensic findings |
| `docs/GENIUS_INTELLIGENCE_V3/GENIUS_TOOL_V3_BASELINE_AUDIT.md` §058 | Prior formula/status audit, HOLD verdict |
| `docs/SMARTTOOLS_CATALOG_051_060_RUNTIME_AUDIT.md` §058 | Catalog vs runtime mismatch |

## R5 recorded defects and their disposition

| R5 finding | Disposition in this cycle |
| --- | --- |
| Formula status NOT RUN; no independent golden case | Closed: independent hand arithmetic goldens 60/800/35 → 7.5 % and 0.4375 % (display 0.44 %), plus 150/500/20 → 30 % and 0.4 %. No clinical constant is used. |
| Primary output is raw JSON | Closed: strict descriptive result rendered in CORE-5 boxes 2 and 3; raw JSON no longer shown. |
| No what-if surface | Closed for DHT: box 5 recomputes with testosterone and estradiol fixed, labelled as a scenario, not a forecast. |
| AI explainer receives no typed findings | Not closed and not faked: no AI provider is called; box 12 states that rating and AI explanation are NOT_AVAILABLE. |
| Schema is not strict | Closed: `.strict()` input and result schemas; unexpected keys rejected at both boundaries. |
| Clinical bands `dht-low/balanced/androgenic-dominant` and `low-e2-context/balanced/e2-dominant` | Removed from runtime; recorded only as retired `RETIRED_PENDING_D_CLIN` inventory and never applied. |
| Fabricated confidence 0.85 / 0.75 and invented `referenceRange` | Removed; `confidence: null`, `dataQuality: 'not_assessed'`, `reference_range: null`. |
| Prefilled 60/800/35 and 1970 timestamps | Removed; the tool starts EMPTY and uses the supplied calculation time. |
| Draft persistence and Bio-Dashboard commit (W18) | Removed; `data-r6-persistence="none"`, no storage access. |

## P1–P10 disposition

| Proposal | State | Evidence / reason |
| --- | --- | --- |
| P1 formula evidence copilot | PARTIAL | Arithmetic identity and SI conversion are cited at E1 (formula sources). A clinical guideline pack is absent, so D-C4 stays open and no clinical constant is introduced. |
| P2 boundary/unit coach | DONE | `ANDROGENIC_BALANCE_LIMITS`, field contract bounds, localized field errors, 10 boundary rejections and NaN/Infinity/non-number rejection. |
| P3 result narrative | DONE | Deterministic template anchored to the two ratios, unit, formula ids and limitations; no unsupported prediction. |
| P4 DHT what-if | DONE | Box 5, default 100 ng/dL, recomputes DHT/T only, shows percentage-point delta, labelled scenario. |
| P5 current-status panel | NOT_AVAILABLE | No approved clinical range exists; status is `NOT_AVAILABLE` with reason `PENDING_D_C4_D_CLIN`. |
| P6 measurement-aware layer | PARTIAL | Inputs are canonical laboratory units (ng/dL, pg/mL); E2 is converted once with the documented 0.1 factor. No imperial hormone unit is offered because no valid consumer unit exists for these analytes. |
| P7 bilingual/RTL contract | DONE | 139 EN + 139 AR keys, parity test, Arabic RTL render, localized states and errors. |
| P8 visual summary | NOT_IMPLEMENTED | No chart is shown; values are presented as text and in the CSV. A chart would add visual implication without new evidence. |
| P9 grounded AI explanation | NOT_AVAILABLE | No AI call; capability contract and box 12 say so explicitly. |
| P10 cross-tool handoff | DONE (manual) | Plain links to 057 and 059 with manual re-entry only; no value is transferred or prefilled. |

## History constraints carried forward

- Stable ID, slug and both routes are unchanged.
- No database, Supabase, RLS, migration, session or cloud persistence is touched.
- No paid AI provider is called.
- The retired bands remain documented as unapproved history and are never evaluated.
- Tool 057 evidence and history are not rewritten; 058 consumes only its published route and identity.

## Verdict

R5 gaps that can be closed without external approval are closed. Gaps that require D-C4, D-CLIN, W18 or an approved AI provider remain explicitly NOT_AVAILABLE and are not counted as passes.