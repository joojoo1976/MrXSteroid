# Tool 068 — gate status

**The tool is NOT RELEASED.**

| Gate | Status | Evidence / reason |
|---|---|---|
| E0 claims suppressed | PASS | 17 claims, all E0 / suppressed |
| E1 self-report contract definition | PASS | One E1 definition with no clinical authority |
| E2 source presence | PASS | Source object and tests present; no clinical source pack |
| E3-local implementation evidence | **PASS 60/60 atomic** | Tests, tsc, lint, build, browser |
| E4 hosted runtime | **BLOCKED** | No authorized hosted Preview, SSO or Deployment ID |
| E5 release | **NOT RUN** | No release decision or action |
| Clinical staging / fibrosis / escalation model | **BLOCKED** | No approved clinical model or specialist sign-off |
| Reference range / confidence | **NOT_AVAILABLE** | Null by contract |
| Owner acceptance | **PENDING** | No owner acceptance inferred |
| W18 history/adaptive | **NOT_AVAILABLE** | No approval, no history implementation |
| Deployment | **NOT RUN** | Local port 3104 only |
| Database / RLS / migration | **NOT TOUCHED** | Out of scope |

## Permitted wording

- E3-local 60/60 applicable atomic requirements PASS.
- E4 BLOCKED; E5 NOT RUN; owner PENDING; NOT RELEASED.
- Descriptive self-report record with explicit N/A clinical fields.

## Forbidden wording

- 100% verified without the E3-local qualifier.
- Clinically validated, production released, owner approved, E4 complete.
- Any stage, grade, fibrosis, escalation, warning, diagnosis, treatment, reference range, confidence or recommendation claim.

## Denominator rule

Strict score = 100 x PASS(E3+) / Applicable Atomic Requirements = 100 x 60 / 60 = 100.00%.

PASS_WITH_GAP is not in the numerator. BLOCKED and PENDING_OWNER would remain in the denominator if they were applicable local requirements; they are declared here as E4/E5/owner gates, not rewritten into local PASS.
