# Tool 059 — Engine and Mathematical Contract

## 1. Purpose

The engine converts four validated self-reports into a descriptive arithmetic
statement. It is deliberately too small to be mistaken for a receptor model.

## 2. Formula

Let:

- `s` = `sleep_hours` (h/night), 0 ≤ s ≤ 14
- `D` = 7 days/week (arithmetic constant)
- `R` = 7 h/night (stated arithmetic reference, not a clinical target)

Then:

```
weekly_sleep_hours   = s × 7
weekly_reference     = 7 × 7 = 49
sleep_debt_hours_week = max(0, 49 − s×7)
```

Only `sleep_hours` enters the subtraction. The other three values are echoed and
displayed; they do not enter any receptor, hormonal or clinical equation.

## 3. Constants and identifiers

| Identifier | Value | Provenance |
|---|---|---|
| `DAYS_PER_WEEK` | 7 | calendar definition |
| `SLEEP_REFERENCE_HOURS_PER_NIGHT` | 7 | explicit arithmetic reference, not a guideline |
| `formula_id` | `context-descriptive-v1` | this contract |
| `constants_id` | `sleep-reference-7h` | this contract |

The reference is not presented as a sleep requirement or a health target. If a
future owner supplies an approved reference, it must be versioned as a new
`constants_id`; the current contract must not be silently edited.

## 4. Invariants

1. `sleep_debt_hours_per_week ≥ 0` for all valid s.
2. `sleep_debt_hours_per_week = 0` for s ≥ 7.
3. Monotone non-increasing in s: increasing sleep cannot increase debt.
4. Exact at integer and half-hour inputs; no rounding inside the engine.
5. Deterministic: same input → same output, no clock, locale, random or network.
6. `claims_suppressed` is always 7.
7. No receptor-dependent branch exists.

## 5. Golden vectors

| s (h/night) | weekly sleep | debt (h/week) |
|---|---|---|
| 0 | 0 | 49 |
| 5 | 35 | 14 |
| 6 | 42 | 7 |
| 6.5 | 45.5 | 3.5 |
| 7 | 49 | 0 |
| 8 | 56 | 0 |
| 10 | 70 | 0 |
| 14 | 98 | 0 |

## 6. Boundary behavior

`s = 0` yields 49, the maximum possible value under the contract. `s = 14`
yields 0. Values outside [0,14] are rejected before the engine. `NaN` and
`Infinity` are rejected by Zod and by the UI parser.

## 7. What the formula is not

- Not a measure of sleep quality, sleep need, receptor activity or health.
- Not a diagnostic criterion; 7 h/night is not asserted as a requirement.
- Not a dose, cycle, recovery or treatment calculation.
- Not validated against any clinical population; there is no E4 claim.

## 8. Precision and display

The engine returns the JavaScript number. The UI displays one decimal place for
the debt. The CSV writes the number as computed. No confidence interval,
standard deviation, percentage or classification is attached.
