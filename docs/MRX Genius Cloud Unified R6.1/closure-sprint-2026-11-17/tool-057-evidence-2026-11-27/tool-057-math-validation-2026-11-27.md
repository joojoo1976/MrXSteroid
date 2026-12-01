# Tool 057 — Mathematical Validation Report (R6.1 / R2)

- **Tool:** `mrx.tool.057-free-testosterone-manager`
- **Slug:** `tool-057-free-testosterone-manager`
- **Cycle:** R6.1, 2026-11-27
- **Engine:** `lib/tools/engines/tool-057-free-testosterone-manager.ts`
- **Schema:** `lib/tools/schemas/tool-057-free-testosterone-manager.ts`
- **Evidence level:** E3 (implementation correctness). **Clinical validity of thresholds/reference ranges is NOT claimed** (D-C4).
- **Verdict:** the previous simplified model was **mathematically wrong** for this tool (it omitted the free-fraction `+1` term and mixed molar-mass constants). The replacement reproduces the published equilibrium-binding equation and all goldens below.

## 1. Previous implementation (retired)

```text
total_nmol   = ng_dL × 0.0347
albumin_mol  = (g_dL × 10) / 66441
n            = 1e9 × SHBG × 1e-9 + 3.6e4 × albumin_mol
free_nmol    = total_nmol / (1 + n)
free_pg_ml   = round1(free_nmol × 288.4)
free_pct     = round1(free_nmol / total_nmol × 100)
```

Defects:
1. the `+1` free-fraction offset is applied to the **denominator** but the SHBG/albumin terms are not a solution of the binding equilibrium; the result is a linear approximation, not the published equation;
2. `66441` g/mol is the molar mass of **albumin**, used as if it were a binding constant, and `3.6e4` is then applied to a concentration already divided by that mass — a double conversion;
3. `0.0347` and `288.4` are truncated constants, not the single molar mass `288.42`;
4. at the reference point this produced **93.1 pg/mL / 1.9 %** instead of **112.4 pg/mL / 2.25 %** (≈17.2 % understatement).

## 2. Implemented equation (single source of truth)

With `T` = total testosterone (nmol/L), `S` = SHBG (nmol/L), `A` = albumin (g/L):

```text
N  = 0.5217·A + 1
x  = N + S − T
FT = 2·T / (x + sqrt(x² + 4·N·T))          [stable form]
```

Algebraic identity with the published numerator form:

```text
FT_naive = (T − N − S + sqrt((N + S − T)² + 4NT)) / (2N)
         = (−x + sqrt(x² + 4NT)) / (2N)
         × (x + sqrt(x² + 4NT)) / (x + sqrt(x² + 4NT))
         = ((x² + 4NT) − x²) / (2N·(x + sqrt(x² + 4NT)))
         = 4NT / (2N·(x + sqrt(x² + 4NT)))
         = 2T / (x + sqrt(x² + 4NT))                 ∎
```

The stable form is used because the naive numerator subtracts two nearly equal quantities when `T` is small; the engine test asserts agreement over an 8×8×7 grid (448 cases) to `1e-12` relative.

## 3. Constants and conversions

| Constant | Value | Source | Status |
| --- | --- | --- | --- |
| Testosterone molar mass | 288.42 g/mol | published value used by both conversions | E3 (arithmetic), D-C4 (bibliographic verification pending) |
| `ng/dL → nmol/L` | `10 / 288.42 = 0.034671659…` | derived | E3 |
| `nmol/L → pg/mL` | `288.42` | derived | E3 |
| Albumin binding coefficient | `0.5217 L/g` | Vermeulen 1999 equation | PENDING_D_C4 |
| Free-fraction offset | `1` | same equation | PENDING_D_C4 |
| `g/dL → g/L` | `× 10` | SI | E3 |

Conversion proof: `1 ng/dL = 10 ng/L = 10 pg/mL`; `10 pg/mL ÷ 288.42 pg/mL per nmol/L = 0.034671659 nmol/L`. The engine test asserts the round trip `1 → 0.034671659 → 10.000000` within `1e-10`.

## 4. Golden cases (independently computed with node, then asserted in the engine test)

| # | Total (ng/dL) | SHBG (nmol/L) | Albumin (g/dL) | T (nmol/L) | N (nmol/L) | FT (nmol/L) | FT (pg/mL) | FT % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A | 500 | 30 | 4.2 | 17.335830 | 22.911400 | 0.38956085 | **112.4** | **2.25** |
| B | 100 | 5 | 3.0 | 3.467166 | 16.651000 | 0.16557032 | 47.8 | 4.78 |
| C | 3000 | 200 | 6.0 | 104.014978 | 32.302000 | 0.69068225 | 199.2 | 0.66 |
| D | 10 | 5 | 3.0 | 0.346717 | 16.651000 | 0.01607260 | 4.6 | 4.64 |
| E | 700 | 50 | 4.5 | 24.270162 | 24.476500 | 0.40388346 | 116.5 | 1.66 |
| F | 264 | 15 | 4.0 | 9.153318 | 21.868000 | 0.27192533 | 78.4 | 2.97 |

The engine test pins A and B to 8 decimal places and asserts the retired model's 93.1 pg/mL, the +20.7 % gap, and the exact display rounding (112.4 / 2.25).

## 5. Boundary and refusal behaviour

- Declared domain: total 10–3000 ng/dL, SHBG 5–200 nmol/L, albumin 3–6 g/dL (inclusive).
- `NaN`, `±Infinity`, zero, negative and any out-of-domain value raise `FreeTestosteroneDomainError` naming the field; no estimate is produced.
- The pipeline rejects the same values before the engine, plus missing/unknown keys and numeric strings (`z.strictObject`).
- The UI never substitutes a default and never coerces an empty field to `0`.
- Maximum observed free T inside the domain: 3000 ng/dL + SHBG 5 + albumin 3 → ≈1727.9 pg/mL; the schema therefore does **not** cap free T at 500 pg/mL (an earlier draft did, and it was removed as an arbitrary, mathematically wrong cap).

## 6. Determinism and rounding

- The engine contains no `Date`, `Math.random`, I/O, React or storage; two calls with the same input return deeply equal objects.
- Display rounding is `roundTo(value, 1)` for pg/mL and `roundTo(value, 2)` for percent, applied **only** to display fields; full-precision values are kept in `free_t_pg_ml` / `free_t_pct`.
- The UI renders the display fields and performs no free-T arithmetic. The only UI arithmetic is the what-if **difference** between two engine outputs (`scenario − current`), rounded to 1 decimal, labelled as a difference.

## 7. Uncertainty (explicitly not modelled)

No confidence score, interval or assay-variation model is claimed. The estimate inherits: assay imprecision of the three inputs, SHBG isoform differences, albumin measurement error, competing drugs, and the equation's equilibrium assumptions. The UI states this in Box 3 and shows `confidence: null` in provenance.

## 8. Open gates

| Gate | Status | Effect |
| --- | --- | --- |
| D-C4 formula/constants source pack | **PENDING** | Two bibliographic references are listed but not independently verified; no approved clinical pack exists. |
| D-CLIN clinical interpretation | **PENDING** | No reference range, band, diagnosis or treatment guidance is produced. |
| E4 runtime | **NOT_CLAIMED** | Browser evidence is local-production only; no live URL/Deployment ID. |

## 9. Verdict

**R2 = PASS for mathematical implementation integrity (E3).** The equation, constants, conversions, equivalence, boundaries and determinism are proven by executable tests. **Clinical validity is not proven and is not claimed.**
