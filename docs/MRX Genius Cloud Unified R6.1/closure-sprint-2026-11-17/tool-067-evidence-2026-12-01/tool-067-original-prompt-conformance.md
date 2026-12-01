# Tool 067 — original brief conformance

| Brief requirement | Implementation | Evidence | Status |
|---|---|---|---|
| Execute 067 accelerated full cycle from R0 | R0 hashes revalidated, source replaced, full evidence package built | R0 report; this package | PASS |
| Cover R5 and R1–R8 | 40-row R5 reconciliation; 60 atomic R1–R8 rows | R5 report; R1–R8 crosswalk | PASS |
| Preserve sealed 066 at f47188e | Six 066 core files hash-identical at HEAD | source-manifest.json preserved_066 | PASS |
| Preserve 056–066 source/evidence | No 056–065 source touched; 066 untouched; 067-only commit | tool-067-before-after-sha.csv | PASS |
| Use committed R0 discovery | Reused tool-066-discovery-067-070 md/json without modification | R0 report | PASS |
| Correct unsupported ratio/threshold/band claims | 14–30, 15/60, bands and warnings removed; 17 E0 claims suppressed | claims report | PASS |
| Show T and E2 separately with units/provenance | Four result cards and typed provenance | browser FULL; pipeline | PASS |
| Numeric derivative explicit math/units, descriptive label | x10 conversion and dimensionless quotient with formula box | math report; UI | PASS |
| Prohibit unsupported labels | No Optimal Ratio, Estrogen Dominance, Androgen Excess, Crushed E2, Clinical Warning or Treatment Recommendation as affirmative result | browser forbidden-label check; claims report | PASS |
| N/A when unapproved | clinical_assessment N/A, reference null, confidence null, dataQuality not_assessed, claims E0 | schema; browser attrs; CSV | PASS |
| Remove 600/30 defaults, auto-draft, storage, snapshot, fake time, AI context, 0.85/0.75, 14–30, z.any, raw machine codes | All absent; static scan NONE for persistence/network/loose schema | static-scan.log | PASS |
| Build R5 reconciliation in required five-column form | 40 rows Original → Historical → Current → Evidence → Gap | R5 report | PASS |
| Required architecture | Strict Input → Validated Input → Descriptive Engine → Full Result Validation → Descriptive Validation → Canonical ToolOutput | architecture report | PASS |
| Five UI states and four contract states | EMPTY/PARTIAL/INVALID/FULL/DEGRADED; EMPTY/PARTIAL/INVALID/READY | UI tests; browser | PASS |
| GENIUS-12 fixed order and CORE-5 [2,3,7,9,12] | 12 boxes, c1..c5 exactly on those boxes | browser; UI test | PASS |
| No unapproved history/rating/sensitivity/clinical what-if | No history/rating; what-if recomputes arithmetic only | browser; UI test | PASS |
| Atomic 067-only ledger; no denominator manipulation | 60 atomic rows, declared inclusion rule, 60 PASS | ledger; summary | PASS |
| Strict numerator excludes PASS_WITH_GAP | No PASS_WITH_GAP rows | summary | PASS |
| BLOCKED/PENDING_OWNER remain in denominator if applicable | No atomic BLOCKED/PENDING; external E4/E5/owner separated and declared | gate status | PASS |
| Independent branch, normal push only | feat/tool-067-estrogen-balance-calculator; push recorded after evidence commit | commit/push logs | PASS |
| No force push, merge, rebase, reset, clean, deploy, DB/RLS | None executed | commit/push logs | PASS |
| EN /smarttools/hormonal-health/tool-067... and AR /ar/... | Both 200, correct lang/dir | route-probe.json | PASS |
| 068–070 read-only R0 until 067 complete | No 068–070 source edits in 067 commit | source manifest | PASS |

## Honest limitations

- Browser evidence is local exact-commit production runtime (E3-local), not authorized hosted E4.
- Clinical model, assay-specific range, specialist sign-off and owner acceptance do not exist. The tool deliberately returns N/A.
- Console shows an environment-configuration warning for missing Supabase variables in the isolated server. It did not prevent rendering or produce an uncaught exception; it is recorded in browser-evidence.json.
- The shared site metadata emits the EN canonical URL on the AR route. This shared-layout observation is outside the 067 atomic scope and is not counted as a PASS or a hidden gap.
