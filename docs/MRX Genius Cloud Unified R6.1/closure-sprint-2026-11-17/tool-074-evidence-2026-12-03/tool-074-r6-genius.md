# Tool 074 — R6 GENIUS-12 Evidence

**File:** `components/tools/tool-074-blood-pressure-tracker.genius.tsx`  
**Wiring:** `lib/tools/r6/manifest.ts` includes `tool-074-blood-pressure-tracker` in `R6_EXEMPT_SLUGS`, so the generic R6 shell does not add a second GENIUS/AI surface.

## Contract

- Exactly **12** boxes, numbered 1 through 12.
- Fixed order; no conditional insertion or reordering.
- CORE-5 at positions **2, 3, 7, 9, 12**.
- The custom surface renders only truthful fields and limitations; no score or forecast box is fabricated.
- The AI explainer is excluded for this slug; no result data leaves the page.

## Verification

| Check | Result | Evidence |
| --- | --- | --- |
| 12 boxes rendered | 12 | `en-genius` browser check |
| CORE boxes rendered | 5 | `en-genius` browser check |
| Order is 1..12 | `1,2,3,4,5,6,7,8,9,10,11,12` | `en-genius` browser check |
| No duplicate generic “Genius results (12)” | absent | final screenshot / DOM check |
| No shared AI explainer | absent | AI shell test + privacy browser check |
| Manifest test freezes the exemption | 7/7 PASS | `lib/tools/r6/manifest.test.ts` |

The contract test also verifies that the tool's result descriptor is not a raw engine passthrough, so a GENIUS box cannot display a value the engine did not produce.
