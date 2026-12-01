# Tool 070 — R0 Baseline

- Baseline commit: `c8063bceeaf226aca8ea7b59325eb1d5c36d0938`
- Baseline tree: `5a1ae757038067ba78967c956e6f0500ac5014a7`
- Baseline branch: `feat/tool-070-oxidative-stress-calculator`
- Captured from `git show c8063bce...:<path>` before any 070 edit.

## Original files

| File | SHA-256 | Bytes | Lines |
| --- | --- | ---: | ---: |
| `components/tools/tool-070-oxidative-stress-calculator.tsx` | `C549D5304F35A520DB6352C7528F0598DEAE18BCBEE5FCBAC4E7FBAA6CF7AB00` | 10,881 | 152 |
| `lib/tools/engines/tool-070-oxidative-stress-calculator.ts` | `4EC07FFD7C06F6F08D8C3C1BFFAF6B1A10097ACC12C09929B3808CBDC3F21CFE` | 3,151 | 103 |
| `lib/tools/engines/tool-070-oxidative-stress-calculator.test.ts` | `B265861D85A8CCB309B42272DA4E85977AC3575A212829F339A55CC977EF57F9` | 2,239 | 51 |
| `lib/tools/schemas/tool-070-oxidative-stress-calculator.ts` | `A9EA4BF90196DA6D8DCA8A7D744BE6302946B4991D1B17AC3E97E020ED4A43A6` | 1,295 | 39 |
| `lib/tools/adapters/tool-070-oxidative-stress-calculator.ts` | `593984316DF20D96B9A49AD3B6953F2C53BA83A739EF406DB03AF3E38EB19619` | 3,194 | 89 |
| `i18n/tool-070-oxidative-stress-calculator.json` | `66BA5EA509C7B8FDE75B28FBFC65A33486A1BDD068B033D56B2CF859965843A6` | 1,934 | 30 |
| `app/smarttools/tool-070-oxidative-stress-calculator/page.tsx` | `49E042FBA7B6B4AACBF22293C712C45166452AF1350B92CDB2F2ADF38C8A4589` | 379 | 9 |

The route page is included for audit completeness; it was a legacy redirect and was not modified by this cycle.

## Baseline behavior

The R0 implementation produced a 0–100 oxidative-burden score and a low/medium/high tier. It started from a 10-point baseline and added sleep, hard-training, smoking/vaping, high-sugar/ultraprocessed diet, androgen-dose and antioxidant points, attached a confidence value and emitted an endothelial-risk warning.

Those weights, the 0–100 reference range, the 30/60 tier boundaries, the 25-point smoking penalty, the 15-point antioxidant credit and the clinical warning were product constants. No approved oxidative-stress, redox, endothelial or supplement model, source pack, reference range or clinical validation exists in this repository.

## Why R0 could not be preserved

- No approved oxidative-stress or redox balance source pack exists in the repository.
- The score, tier, weights, reference range and confidence were product assumptions.
- Self-reported sleep, training, smoking, diet and androgen dose are not redox biomarkers.
- The legacy page also exposed AI analysis, a Bio-Dashboard snapshot, auto-saved drafts and cloud transfer for health values; those paths are outside the approved descriptive scope.

The hashes above are the immutable comparison point for the source manifest. No older tool, evidence report or commit was deleted to create this baseline.
