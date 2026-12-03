# Tool 076 — Test Plan (Not Executed)

**Status:** test planning only. No Tool 076 production test was added or modified. The implementation gate is BLOCKED.

The existing baseline focused run (3 files, 25 tests) is recorded in the R0 report. It is **not** evidence for the planned atomic requirements and is not counted in the acceptance numerator.

## Planned atomic tests (after authorization)

| ID | Test | Requirement |
|---|---|---|
| T01 | Empty initial state has no values and no output | C02 |
| T02 | Reject HCT below 30, above 65, NaN, Infinity | C07 |
| T03 | Reject missing HCT, unknown hydration/androgen enum, invalid measured unit | C07 |
| T04 | Accept HCT 30 and 65 boundaries | C07 |
| T05 | Accept total protein as optional; reject below 4.5 / above 10.0 | C07 |
| T06 | Exact echo of HCT, TP, hydration, androgen and measured observation | C09 |
| T07 | Deterministic record_id for identical input; different id for changed input | C09 |
| T08 | No relative score field anywhere in result, UI or adapter | C10 |
| T09 | No viscosity band field anywhere in result, UI or adapter | C11 |
| T10 | No synthetic cP field when no measured observation is entered | C12 |
| T11 | No protein/hydration/androgen correction in output | C13 |
| T12 | No androgen thrombotic warning | C14 |
| T13 | `reference_range === null`, `confidence === null`, `clinical_assessment === NOT_AVAILABLE`, `dataQuality === 'not_assessed'` | C15–C16 |
| T14 | Measured whole-blood observation without method/shear is rejected or returned NOT_AVAILABLE with reason | C09 |
| T15 | Measured whole-blood observation with cP/mPa·s, method, shear and temperature is echoed, not interpreted | C09 |
| T16 | Plasma and serum specimens are distinct; no whole-blood range applied | C09 |
| T17 | Result schema rejects unknown extra score/band/cP keys (strict) | C08 |
| T18 | Adapter cannot call the engine directly; guarded pipeline only | C17–C18 |
| T19 | Every validation failure returns `{ ok: false, error }` and no partial ToolOutput | C18 |
| T20 | Five UI states: EMPTY, PARTIAL, INVALID, FULL, DEGRADED | C19 |
| T21 | GENIUS-12 renders 12 boxes with CORE-5 at 2,3,7,9,12 and N/A reasons | C20 |
| T22 | EN/AR key parity and no English fragment in AR result/errors | C21 |
| T23 | RTL/LTR direction and 390/1440 px layout | C21 |
| T24 | No localStorage/sessionStorage/IndexedDB/network/dashboard calls | C05 |
| T25 | CSV is local, explicit-action only, includes N/A and no score/band | C22 |
| T26 | Shared regression and P-03 posture | C23 |
| T27 | TypeScript, scoped ESLint and production build | C23 |
| T28 | Route probes EN/AR and legacy redirect | C01, C23 |

## Browser plan (not run)

| # | Scenario | Width | Assertion |
|---|---|---|---|
| B01 | EN empty | 1440 | EMPTY; no defaults; all N/A reasons visible |
| B02 | AR empty | 1440 | RTL; 13+ localized labels; no English result fragment |
| B03 | EN invalid HCT 29.9 | 1440 | INVALID; no output |
| B04 | EN partial: HCT only | 1440 | PARTIAL; no synthetic cP |
| B05 | EN full descriptive record | 1440 | FULL; exact echo; N/A clinical fields |
| B06 | EN measured viscosity with provenance | 1440 | measured observation displayed without category |
| B07 | EN measured viscosity missing shear | 1440 | DEGRADED or INVALID; explicit reason |
| B08 | AR full record | 1440 | RTL; exact echo; N/A |
| B09 | EN mobile | 390 | no overflow; accessible controls |
| B10 | AR mobile | 390 | no overflow; RTL |
| B11 | Keyboard traversal | 1440 | focus order and labels |
| B12 | CSV explicit action | 1440 | local download; 0 network requests |
| B13 | Privacy | all | no storage write, no Supabase/DB, no AI transfer |
| B14 | GENIUS-12 | 1440 | 12 boxes, CORE-5 positions, N/A reasons |

## Not run

- No browser capture has been performed for this blocked cycle.
- No new unit test or component test has been written.
- No typecheck/lint/build is presented as validation of an implementation that does not exist.
