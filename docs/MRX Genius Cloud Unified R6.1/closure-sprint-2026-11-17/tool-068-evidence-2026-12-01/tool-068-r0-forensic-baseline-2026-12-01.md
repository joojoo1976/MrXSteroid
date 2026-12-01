# Tool 068 — R0 forensic baseline (2026-12-01)

## Scope

- Tool: 068 — Gynecomastia Tracker
- Identity: mrx.tool.068-gynecomastia-tracker
- Slug: tool-068-gynecomastia-tracker
- Category: medical-monitoring
- Catalog order: 840
- Access: free
- Branch: feat/tool-068-gynecomastia-tracker
- Worktree: E:\MrXSteroid-worktrees\tool068-build
- Parent/base commit: fac04ca5a8dd6663c7bce8fce07e65e8d568cb40
- Previous sealed tool: 067 at fac04ca5a8dd6663c7bce8fce07e65e8d568cb40; 066 at f47188ea8b3e885abda6a07f42967ae3d8fb5e98

## Pre-write hash verification

All six original 068 files were hashed before any write. Every hash matched the discovery baseline.

| File | Lines | SHA-256 |
|---|---:|---|
| components/tools/tool-068-gynecomastia-tracker.tsx | 158 | 4291A3BFC3AD34EE50C39AF5CA8C0C72B25E5D5711C20E8CFFBF854206ED243A |
| lib/tools/engines/tool-068-gynecomastia-tracker.ts | 65 | CAD9370A13661B8D8C7B8E8D8463A58CC62EFCEA340AF0311BBBE3E9BA261AF8 |
| lib/tools/engines/tool-068-gynecomastia-tracker.test.ts | 46 | 400A1A31A57B6A19FFFD0DECAD95E10ED16CFBCC462F0C0BD7356B2CD43246C5 |
| lib/tools/schemas/tool-068-gynecomastia-tracker.ts | 39 | EB50E87FF930F03E4164B33DA1FCB4BFEC85D3579E5AA58109B42FF88C666913 |
| lib/tools/adapters/tool-068-gynecomastia-tracker.ts | 96 | 99EE787DFA60E10AC6E95EEB38915A2E604D283E12FC5B7AF47A0C7B56CEC016 |
| i18n/tool-068-gynecomastia-tracker.json | 29 | C3BDB8F6A2117FF16A298A02665E7C19409E369665ACB94EBC6FAC3E31571B9C |

The machine-readable copy is tool-068-r0-hashes.json.

## Legacy implementation inventory

The parent version was a staging calculator, not a descriptive record:

- Defaults: tenderness true, palpable lump false, duration 2 weeks.
- Max duration: 52 weeks.
- Result: progression_stage, fibrosis_risk, escalation_needed and warnings.
- Stage values: none, subclinical-sensitivity, early-budding, progressive-glandular.
- Fibrosis values: reversible-early, moderate-risk, established-fibrotic.
- Unsupported cut-offs: 2 cm, 12 weeks, 8 weeks and 24 weeks.
- Confidence values 0.8 and 0.7 and a 0-to-3 stage reference range.
- Auto-draft save/load, Bio-Dashboard snapshot, AI context and a 1970 timestamp.
- No EMPTY/PARTIAL/INVALID/DEGRADED state model, no N/A extension, no GENIUS-12 boxes, no claims register and no tests for the new contract.

## Disposition

R0 is preserved as history only. The tool was replaced with a descriptive self-report observation record. No clinical staging, fibrosis grade, escalation rule, warning, reference range, confidence score, prediction or recommendation is allowed without an approved clinical source and specialist sign-off.

## Prior-tool preservation

No file owned by 066 or 067 was modified. The only shared edits are 068 integration points: catalog description, manifest exemption, AI suppression and the 066–070 batch fixture.
