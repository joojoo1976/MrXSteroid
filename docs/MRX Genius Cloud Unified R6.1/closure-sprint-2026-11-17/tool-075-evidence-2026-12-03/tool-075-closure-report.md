# Tool 075 — Closure Report

## Identity

- Tool: `mrx.tool.075-arterial-health-manager`
- Baseline: `27dadc89d9dd2068369dc408819d91b4a7076e98`
- Branch: `feat/tool-075-arterial-health-manager`
- Evidence tier: **E3-local**
- Release state: **NOT RELEASED**

## What was wrong

The legacy engine produced a 0–100 “arterial risk score” from unvalidated age, smoking, pulse-pressure and lipid-ratio weights, then mapped it to fabricated stiffness bands. The UI pre-filled health values (age 32, BP 120/78, lipids 185/52/95), auto-drafted, wrote to the Bio-Dashboard, could emit a fake 1970 date and used the shared AI shell. None of those behaviours had a source-validated model.

## What replaced it

A single-record, strict, descriptive arithmetic record:

- required SBP/DBP with inclusive plausibility bounds and SBP > DBP;
- optional age, smoker, TC, HDL and TG, echoed but not scored;
- PP = SBP − DBP; MAP = DBP + (SBP − DBP)/3; TC/HDL and TG/HDL only when both values exist;
- one AHA/ACC 2025 adult reference category;
- explicit `NOT_AVAILABLE` for arterial score, stiffness band, lipid interpretation, diagnosis, clinical assessment and emergency determination;
- six N/A panels, five limitations, source link, local CSV and manual cross-links only;
- no defaults, drafts, DB, storage, network transfer, AI context or fake timestamp.

## Evidence

| Area | Result |
| --- | --- |
| Focused tests | 76/76 across 10 files |
| Browser | 66/66 checks, 14 scenarios, 0 console errors, 0 sensitive requests |
| Typecheck | exit 0 |
| Scoped lint | exit 0, 0 errors |
| Production build | exit 0 |
| Routes | 6/6 |
| Full suite | 54 failed / 7454 passed / 5 skipped; 0 Tool 075 failures; FAIL_BASELINE |
| Ledger | 65 PASS / 1 FAIL_BASELINE / 4 BLOCKED / 1 PENDING / 0 PASS_WITH_GAP |

**Rate:** 100 × 65 / 71 = **91.55%** (E3-local).

## Not achieved

- E4 independent clinical approval.
- E5 deployed preview/production observation.
- D-C4 legal/source-pack approval.
- W18 History/Rating owner decision.
- Owner release acceptance.

## Honest conclusion

The fabricated score, stiffness bands, defaults, auto-draft/Bio-Dashboard/AI path and fake timestamp are removed and guarded by code and tests. The tool is evidence-backed at E3-local only. It is not clinically approved, not deployed as a release, not 100%, and not released.
