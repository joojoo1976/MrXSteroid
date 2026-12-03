# Tool 075 — R3 Deterministic Engine

## Formula set

```text
pulse_pressure = SBP − DBP
mean_arterial_pressure = round((DBP + (SBP − DBP) / 3) × 10) / 10
tc_to_hdl_ratio = round((TC / HDL) × 10) / 10      when both are present
tg_to_hdl_ratio = round((TG / HDL) × 10) / 10      when both are present
```

No other arithmetic is performed. Ratios are `null` if either member is missing.

## AHA/ACC 2025 adult reference category

Evaluated in this order, exactly once:

1. `severe-range` when SBP > 180 or DBP > 120.
2. `stage-2-hypertension` when SBP ≥ 140 or DBP ≥ 90.
3. `stage-1-hypertension` when SBP ≥ 130 or DBP ≥ 80.
4. `elevated` when SBP ≥ 120 and DBP < 80.
5. `normal` otherwise.

Consequences verified by tests: 180/120 is Stage 2; 181/120 and 180/121 are severe. `follow_up_needed` is true only for the severe range and means “recheck and seek clinician guidance if persistent”; it is not an emergency determination.

## Removed model

The legacy 10-point base plus age/smoking/pulse-pressure/lipid additions, the 0–100 clamp and the low/moderate/elevated stiffness bands are absent from the engine. Age and smoking are not read by `manageArterialHealth`; a test proves changing both leaves the computation unchanged.
