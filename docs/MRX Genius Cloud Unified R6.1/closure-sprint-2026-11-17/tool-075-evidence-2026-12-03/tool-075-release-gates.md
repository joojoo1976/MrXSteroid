# Tool 075 — Release Gates

| Gate | Status | Evidence | Consequence |
| --- | --- | --- | --- |
| E0 static review | PASS | source + crosswalk | no release claim |
| E1 unit tests | PASS | 76/76 focused | local confidence |
| E2 integration/adapter | PASS | batch adapter + pipeline | canonical envelope |
| E3-local browser/static | PASS | 66/66 browser checks, tsc/lint/build/routes | E3-local only |
| E4 independent clinical review | **BLOCKED** | D-CLIN request; no reviewer record | cannot release |
| E5 deployed preview + production observation | **BLOCKED** | no authorized deployment | cannot release |
| D-C4 legal/source pack | **BLOCKED** | sources cited; no legal sign-off | cannot release public claims |
| W18 History/Rating decision | **PENDING** | no owner decision; surfaces absent | default remains absent |
| GitHub Pages docs build | **FAIL_BASELINE** | baseline `27dadc89` and post-merge run both fail at pre-existing R5 doc; Tool 075 marker fixed | not E5; cannot be called green |
| Owner release acceptance | **BLOCKED** | no acceptance | **NOT RELEASED** |

## Release statement

Tool 075 is **NOT RELEASED**. Its achieved evidence tier is **E3-local** with a ledger of **65 PASS / 1 FAIL_BASELINE / 4 BLOCKED / 1 PENDING / 0 PASS_WITH_GAP = 91.55%**. This is not a 100% claim and not a production readiness statement.
