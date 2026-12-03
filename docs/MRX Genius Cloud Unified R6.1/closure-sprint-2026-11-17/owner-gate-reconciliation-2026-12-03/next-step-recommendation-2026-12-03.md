# Next Step Recommendation — 2026-12-03

**Baseline:** `e6d03c1917aa1ee988cc8ad1d7d455a57a2833cf`
**Status:** recommendation only. Nothing below is authorised.

## 1. The single recommended next step

**Obtain the owner’s written answers to D-1, D-2, D-4 and D-5, in that order, before any further engineering work on 077, 078 or 079.** D-3 is only relevant if the owner declines D-1 or D-2.

Rationale:

- Every technical requirement for 077, 078 and 079 is downstream of these decisions. Fixing code first would fix the wrong contract if D-5 selects the sourced path, and would be unauthorised work if D-3/D-4 are refused.
- B36 acceptance is the cheapest true unblock for 077/078 because it opens B37; B37 acceptance then opens B38. Two owner signatures open the real path.
- Tool 079 needs B17 completion regardless of any 079-specific waiver, so D-4 should be answered with that fact explicit.

## 2. Suggested sequencing

| Order | Action | Owner | Output |
| ---: | --- | --- | --- |
| 1 | Answer **D-1** (Batch 36) | owner | Signed decision record |
| 2 | Answer **D-2** (Batch 37) if D-1a | owner | Signed decision record plus B37 implementation report, Preview and defect list |
| 3 | Answer **D-5** for 077/078/079 | owner | Descriptive-only or approved source packs |
| 4 | Answer **D-4** for Tool 079 (or commission B17 completion) | owner | Signed decision record |
| 5 | Answer **D-3** only if D-1 or D-2 is not granted | owner | Scoped waivers naming each tool |
| 6 | Plan the scoped implementation cycle | engineering | Scope document, not code |

## 3. What is allowed now

- Reading code, evidence and documentation.
- Recording decisions and gate status.
- Writing planning documents that are clearly marked as conditional.
- Running read-only baseline tests when they produce no status change.
- Preparing source packs if the owner supplies the underlying references.

## 4. What is forbidden now

| Forbidden | Reason |
| --- | --- |
| Editing 077/078/079 source, schemas, adapters, components, tests, i18n or routes | No batch acceptance and no waiver naming these tools |
| Adding R6 contracts/pipelines for 077/078/079 | Implementation work; gated |
| Editing `tool-236` or `bodyfat` to add R6 layers | Requires its own authorisation; B17/Batch 16 gate is closed |
| Changing `lib/tools/r6/manifest.ts` or `lib/tools/registry.ts` | Shared surfaces; no authority |
| Promoting BLOCKED → PENDING/PASS/ACCEPTED | No acceptance evidence exists |
| Any database, Supabase, RLS, Storage, Cloud Sync, W18 or Production action | Out of scope and unauthorised |
| Deployment or release | E4/E5/owner acceptance not satisfied |
| Treating PR #20, passing tests or silence as approval | Explicitly excluded |
| Editing historical evidence packages | Preservation rule |

## 5. What the next engineering cycle would look like if D-1a, D-2a and D-5a are granted

This is a conditional outline only. It is not a commitment and not an authorisation.

1. R0 re-baseline of 077/078 against the then-current `main`, with SHA-256 capture.
2. Descriptive engine contract: observations only, `NOT_AVAILABLE` for score/band/range/confidence, strict Zod schemas.
3. Removal of localStorage draft, Bio-Dashboard write, raw JSON display and the 1970 AI timestamp.
4. Removal of the AI explainer path until a typed findings contract and consent exist.
5. Dedicated canonical route folders plus R6 contract and pipeline per tool.
6. Independent focused tests: strict input, boundary matrix, five UI states, EN/AR, RTL, privacy, route parity.
7. Reviewable Preview, browser matrix, open-defect list, atomic ledger and SHA-256 evidence.
8. Owner preview and acceptance as a separate act.

Even with the outline complete, the tools would remain `E3_LOCAL_ONLY` and `NOT_RELEASED` until E4/E5 and owner acceptance exist.

## 6. Alternate recommended path

If the owner prefers not to answer D-1/D-2, the single acceptable alternative is **D-3a**: two scoped waivers naming `tool-077-nitric-oxide-optimizer` and `tool-078-endothelial-health-manager`, each with permitted files, evidence standard, constraints and date — accompanied by D-5a for both. Without D-5, no engine contract can be fixed and no implementation should start.
