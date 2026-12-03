# Tool 074 — R3 Deterministic Engine Evidence

**File:** `lib/tools/engines/tool-074-blood-pressure-tracker.ts`  
**Tests:** `lib/tools/engines/tool-074-blood-pressure-tracker.test.ts` — 5/5 PASS.

## Implemented calculations

```text
MAP = round((DBP + (SBP - DBP) / 3) * 10) / 10
PP  = SBP - DBP
```

- Inputs are echoed unchanged. Nothing is rounded before the calculation.
- MAP is reported to one decimal; PP is an integer because both inputs are integers.
- No treatment target, perfusion estimate, arterial-stiffness diagnosis or risk prediction is calculated.
- No other formula or hidden constant exists in the engine.

## Category order

1. Severe: `SBP > 180 || DBP > 120`
2. Stage 2: `SBP >= 140 || DBP >= 90`
3. Stage 1: `SBP >= 130 || DBP >= 80`
4. Elevated: `SBP >= 120 && DBP < 80`
5. Normal: otherwise

The order is intentional: the first matching branch wins. Exactly 180/120 does not meet the strict severe comparison and falls to Stage 2; 181/120 and 180/121 meet severe.

## Verified boundaries

| SBP/DBP | Expected category | Result |
| --- | --- | --- |
| 119/79 | normal | normal |
| 120/79 | elevated | elevated |
| 129/79 | elevated | elevated |
| 130/79 | stage 1 | stage-1-hypertension |
| 139/79 | stage 1 | stage-1-hypertension |
| 129/80 | stage 1 | stage-1-hypertension |
| 140/89 | stage 2 | stage-2-hypertension |
| 139/90 | stage 2 | stage-2-hypertension |
| 180/120 | stage 2 | stage-2-hypertension |
| 181/120 | severe | severe-range |
| 180/121 | severe | severe-range |
| 115/75 | normal | normal; MAP 88.3; PP 40 |

## Source alignment

The five ordinary adult categories and the `>180/>120` severe cut-off come from the AHA/ACC 2025 guideline summary and the AHA “When To Call 911” page cited in `docs/SMARTTOOLS_TOOL_074_BP_TRACKER_SOURCES.md`. The tool does not implement the full diagnostic algorithm, pregnancy-specific thresholds, treatment targets or a repeat-average protocol.

## Rejected inputs

The engine/schema reject reversed pairs, NaN, Infinity, values outside 70–240 / 40–150 and extra keys. Rejection is a field-level validation failure; no clamping, no silent normalisation and no partial result.

## Why this is E3-local

The calculations are deterministic and locally tested, but the clinical interpretation and the source pack have not received independent sign-off. E3-local is the correct ceiling; E4 is blocked.
