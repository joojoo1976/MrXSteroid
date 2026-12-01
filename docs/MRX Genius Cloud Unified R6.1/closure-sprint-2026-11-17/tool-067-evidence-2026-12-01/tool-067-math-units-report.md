# Tool 067 — mathematical and unit analysis

## Purpose

Tool 067 reports two laboratory measurements and one transparent arithmetic quotient. It does not classify estrogen balance, diagnose a condition, recommend treatment or predict an outcome.

## Inputs and entry bounds

| Field | Unit | Entry minimum | Entry maximum | Meaning of bounds |
|---|---|---:|---:|---|
| total_testosterone_ng_dl | ng/dL | 100 | 3000 | Data-entry guard only; not a reference range |
| estradiol_pg_ml | pg/mL | 5 | 250 | Data-entry guard only; not a reference range |

Both fields are blank on first render. There are no 600/30 defaults. A value is accepted only if it is finite, has at most two decimal places and lies inside the entry bounds. Values outside the bounds are rejected as INVALID, not silently clamped.

## Conversion

Total testosterone is converted to the same mass-concentration unit as estradiol:

**T (pg/mL) = T (ng/dL) × 10**

Derivation:
- 1 ng = 1,000 pg.
- 1 dL = 100 mL.
- Therefore 1 ng/dL = 1,000 pg / 100 mL = 10 pg/mL.

Example: 600 ng/dL × 10 = 6,000 pg/mL.

## Quotient

**Q = T (pg/mL) ÷ E2 (pg/mL)**

The units cancel, so Q is dimensionless. It is a **same-unit mass-concentration quotient**, not a molar ratio, not a free-hormone index, not a physiological ratio and not a diagnostic marker.

Example: 600 ng/dL and 30 pg/mL → 6,000 pg/mL ÷ 30 pg/mL = **200.00**.

A second example: 500 ng/dL and 30 pg/mL → 5,000 ÷ 30 = 166.666... → **166.67** at two-decimal rounding.

## Precision and range

- Engine rounding: Math.round(Q × 100) / 100 (two decimal places).
- Inputs are positive, so rounding is monotone for the tested cases.
- With the entry bounds, the arithmetic quotient lies between 4.00 (100 ng/dL, 250 pg/mL) and 6,000.00 (3,000 ng/dL, 5 pg/mL). This is an arithmetic consequence of the guards, not a clinical range.
- Division by zero is impossible after validation; the engine also guards non-finite values and E2 ≤ 0.

## Why the old result changed from 20 to 200

The legacy engine computed T (ng/dL) / E2 (pg/mL) without converting T. For 600 and 30 that is 600 / 30 = 20, a number mixing ng/dL with pg/mL. The current engine first converts T to pg/mL: 6,000 / 30 = 200. The tenfold difference is exactly the ng/dL-to-pg/mL factor. Neither number is a clinical target.

## What the quotient does not mean

- It does not establish estrogen dominance, androgen dominance, a balanced state or an optimal state.
- It does not establish low or high estradiol.
- It does not incorporate SHBG, free testosterone, assay platform, specimen timing, age, sex, medications or clinical context.
- It does not support a reference range, warning, diagnosis, treatment, dose or prediction.
- It is shown with an explicit label so the user cannot mistake it for a physiological target.

## Verification cases

| Case | T ng/dL | E2 pg/mL | T pg/mL | Q | Expected UI state |
|---|---:|---:|---:|---:|---|
| Empty | blank | blank | — | — | EMPTY |
| Partial | 600 | blank | — | — | PARTIAL |
| Invalid | 600 | -1 | — | — | INVALID |
| Full | 600 | 30 | 6,000 | 200.00 | FULL |
| Full boundary low | 100 | 250 | 1,000 | 4.00 | FULL |
| Full boundary high | 3,000 | 5 | 30,000 | 6,000.00 | FULL |
| What-if | 500 | 30 | 5,000 | 166.67 | FULL + arithmetic scenario |

These cases are asserted in the focused tests and the EN/AR browser run.
