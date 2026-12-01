# Tool 066 — R0 Forensic Baseline (read-only)

**Tool:** Estrogen Sensitivity Manager
**Slug:** `tool-066-estrogen-sensitivity-manager`
**Branch:** `feat/tool-066-estrogen-sensitivity-manager`
**Baseline commit:** `9ff01064a7e93b2f635a0e7d9afc08598499c14e`
**Parent of the 066 branch:** `e8408c2e9c50b5fa00ab113ff119dc39e1b26812` (Tool 065 evidence tip)
**Captured:** 2026-12-01
**Mode:** read-only inspection from Git objects; no pre-change file was edited.

## Files inspected

The baseline includes the seven Tool 066-owned files and the shared integration files
that the cycle must touch. Hashes are SHA-256 over the exact committed bytes at the parent.

| File | Bytes | SHA-256 (prefix) |
|---|---:|---|
| `components/tools/tool-066-estrogen-sensitivity-manager.tsx` | 10722 | `E3C8185FB84A2697…` |
| `lib/tools/engines/tool-066-estrogen-sensitivity-manager.ts` | 2454 | `B401079B549AADDF…` |
| `lib/tools/engines/tool-066-estrogen-sensitivity-manager.test.ts` | 1865 | `E2FE81776F6C3877…` |
| `lib/tools/schemas/tool-066-estrogen-sensitivity-manager.ts` | 1295 | `CCF0D5136F55E83F…` |
| `lib/tools/adapters/tool-066-estrogen-sensitivity-manager.ts` | 3345 | `A1F04C17F7630A9B…` |
| `lib/tools/adapters/tool-066-070-batch.test.ts` | 3642 | `7401477AB599E57B…` |
| `i18n/tool-066-estrogen-sensitivity-manager.json` | 2454 | `A38A979E90A420B9…` |
| `lib/tools/smartToolsCatalog7.ts` | 17403 | `44F45049E8F89003…` |
| `lib/tools/r6/manifest.ts` | 5380 | `4E1AFD1168382FB5…` |
| `lib/tools/r6/manifest.test.ts` | 2586 | `BFD97758DE739E8E…` |
| `components/smarttools/SmartToolsAIExperience.tsx` | 1255 | `5A1417AC1F58FF53…` |
| `components/smarttools/SmartToolsAIExperience.test.tsx` | 3072 | `44CF169F47818E77…` |

Full values are in `tool-066-r0-hashes.json`.

## Legacy behavior observed

The legacy engine was not descriptive. It:

1. Required E2 in **5–200 pg/mL** and had no null/optional context path.
2. Computed `total_symptom_score = water + mood + (nipple ? 3 : 0) + libido(1/2)`,
   a severity-weighted value up to 11, while its result schema declared a 0–20 range.
3. Classified **low-sensitivity** when score ≤ 1 and E2 > 50, **high-sensitivity** when
   score ≥ 4 and E2 ≤ 35, otherwise **normal-sensitivity**.
4. Assigned a **contextual band** of `asymptomatic`, `mild-estrogenic-burden`, or
   `significant-estrogenic-burden`.
5. Emitted monitor warnings such as `nipple_sensitivity_monitor_closely` and
   `symptomatic_at_normal_e2_levels`.
6. Used a non-strict Zod object and loose output fields (`z.any()`, generic strings).
7. The UI auto-filled a draft (E2 30, water 1, mood 1), wrote to browser storage,
   exposed a dashboard-style summary and an AI explainer path.

## R0 risk finding

No approved estrogen-sensitivity model, source, threshold set, band definition, or
recommendation authority was found in the repository. The legacy thresholds (35, 50,
score 4, 14:1–30:1 style ranges) were implementation constants, not sourced clinical
criteria. The classifications, weighted score, contextual bands, warnings, and implied
recommendations are therefore **not supportable** and must not survive the rebuild.

## R0 conclusion

The baseline is reproducible byte-for-byte from Git. The cycle may replace the legacy
classification behavior, but it must not present the result as a validated clinical model.
R0 is **complete**; it does not constitute E4 review or E5 release.
