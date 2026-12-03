# Tool 075 — Change Impact Matrix

| Surface | Change | Impact |
| --- | --- | --- |
| `components/tools/tool-075-arterial-health-manager.tsx` | Rewritten | Single-record guarded UI; no score/bands/defaults/drafts/AI |
| `components/tools/tool-075-arterial-health-manager.genius.tsx` | New | Fixed 12-box GENIUS record, CORE 2/3/7/9/12 |
| `lib/tools/schemas/tool-075-arterial-health-manager.ts` | Rewritten | Strict input/result/output, N/A literals, null provenance |
| `lib/tools/engines/tool-075-arterial-health-manager.ts` | Rewritten | PP/MAP/ratios and exact AHA category; no points model |
| `lib/tools/r6/tool-075-arterial-health-manager-contract.ts` | New | Draft states, field contract, claims, CSV |
| `lib/tools/r6/tool-075-arterial-health-manager-pipeline.ts` | New | Canonical strict pipeline and envelope |
| `lib/tools/adapters/tool-075-arterial-health-manager.ts` | Rewritten | Uses only the guarded pipeline |
| `i18n/tool-075-arterial-health-manager.json` | Rewritten | EN/AR 116/116 parity |
| `lib/tools/r6/manifest.ts` | 1 entry | 075 exempted from generic R6 shell |
| `components/smarttools/SmartToolsAIExperience.tsx` | 1 route exclusion | 075 never opens the AI explainer |
| `lib/tools/smartToolsCatalog7.ts` | Description only | Removes stiffness/lipid-screen overclaim |
| `lib/tools/adapters/tool-071-075-batch.test.ts` | Expectations updated | 075 now returns N/A score and mixed units |
| Tests | 7 new/rewritten Tool 075 files + shared shell tests | 76 focused tests |

## Explicit non-changes

- Registry identity and catalog position unchanged.
- Route hierarchy and legacy redirect behavior unchanged.
- Tool 074 sources and evidence untouched.
- No Production/DB/RLS/migration/environment/deployment change.
- No owner-owned history or rating surface added.
