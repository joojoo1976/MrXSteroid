# Tool 071 — Suppressed Claims

- Claims recorded: **15**
- Evidence level: **E0** for all 15
- Status: **PENDING_SPECIALIST_APPROVAL**
- Evaluation: **NONE**
- Display as clinical guidance: **NONE**

These claim strings document the legacy score, tier, recommendation, warning and persistence assumptions. They are retained only so the suppression is auditable. They are outside the PASS numerator and are never rendered as advice.

| ID | Suppressed claim | Source |
| --- | --- | --- |
| **C-071-01** | A 15-point baseline plus fruit/vegetable, CoQ10, vitamin C/E and zinc/selenium points measures antioxidant defense. | none (E0) |
| **C-071-02** | A score below 40 means depleted defense, 40 to 74 adequate defense and 75 or more robust defense. | none (E0) |
| **C-071-03** | Seven or more daily fruit and vegetable servings add 40 defense points. | none (E0) |
| **C-071-04** | Four to six daily servings add 25 defense points. | none (E0) |
| **C-071-05** | CoQ10 supplementation adds 15 points and supports mitochondrial antioxidant defense. | none (E0) |
| **C-071-06** | Vitamin C and E supplementation add 15 points and protect aqueous and lipid compartments. | none (E0) |
| **C-071-07** | Zinc and selenium supplementation add 15 points and raise SOD and glutathione peroxidase activity. | none (E0) |
| **C-071-08** | A high-oxidative lifestyle with fewer than four servings subtracts 15 points. | none (E0) |
| **C-071-09** | A minimum of five colourful plant servings is the correct recommendation. | none (E0) |
| **C-071-10** | CoQ10 or ubiquinol should be considered when oxidative lifestyle is high. | none (E0) |
| **C-071-11** | The score can guide antioxidant supplement priorities. | none (E0) |
| **C-071-12** | A confidence of 0.8 or 0.7 can be attached to the score. | none (E0) |
| **C-071-13** | A 0-to-100 score is a valid reference range for antioxidant defense. | none (E0) |
| **C-071-14** | A low score proves depleted antioxidant status or predicts clinical risk. | none (E0) |
| **C-071-15** | Auto-saved drafts, a Bio-Dashboard snapshot, AI analysis or cloud transfer may be used for these health values. | none (E0) |

## Repository cross-check

- `TOOL_071_CLAIMS` in `lib/tools/r6/tool-071-antioxidant-manager-contract.ts` contains the same 15 identifiers and claim strings.
- The contract test asserts 15 unique identifiers, `E0`, `source === null` and `suppressed === true`.
- The result literal carries `claims_suppressed: 15`.
