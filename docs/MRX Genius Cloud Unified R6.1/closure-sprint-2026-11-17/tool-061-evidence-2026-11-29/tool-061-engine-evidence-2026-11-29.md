# Tool 061 — Engine evidence

- **File:** `lib/tools/engines/tool-061-hair-loss-tracker.ts`
- **Formula id:** `descriptive-shed-arithmetic-v1`
- **Constants id:** `none`
- **Input contract:** `weekly_shed_counts` 3–12 integers in 0..500; `norwood_stage` null/omitted or integer 1..7.
- **Output:** copied counts, entry count, one-decimal arithmetic mean, exact min/max, last−first change (1 dp), sign-based direction and the stage record.

## Operations

1. `entry_count = counts.length`.
2. `average_weekly_shed = round1(sum(counts) / entry_count)`.
3. `min_weekly_shed = Math.min(...counts)`; `max_weekly_shed = Math.max(...counts)`.
4. `reported_change = round1(last − first)`.
5. `reported_direction` is `increased` if change > 0, `decreased` if < 0, otherwise `unchanged`.
6. `self_reported_norwood_stage` is copied only; no lookup or band.
7. The counts array is copied; the input is not mutated.

`round1` uses `Math.round(value * 10) / 10`, with negative zero normalised to zero. It is arithmetic rounding only; it is not a clinical precision claim.

## Executed examples

| Input counts | Stage | Count | Mean | Min | Max | Change | Direction |
|---|---:|---:|---:|---:|---:|---:|---|
| 30, 40, 50 | null | 3 | 40.0 | 30 | 50 | +20.0 | increased |
| 50, 40, 30 | 3 | 3 | 40.0 | 30 | 50 | −20.0 | decreased |
| 40, 40, 40 | unknown | 3 | 40.0 | 40 | 40 | 0.0 | unchanged |
| 0, 500, 1 | 7 | 3 | 167.0 | 0 | 500 | +1.0 | increased |
| 1, 2, 2 | null | 3 | 1.7 | 1 | 2 | +1.0 | increased |

## Boundary coverage

- 3 entries accepted; 2 entries incomplete; 13 entries rejected as `too_many`.
- 0 and 500 accepted; −1 and 501 rejected; floats, strings, `NaN`, `Infinity`, blank tokens and malformed separators rejected.
- 12 entries accepted; a 12-entry list of 500s averages 500.0.
- Missing/null/`unknown` stage accepted; 0, 8 and arbitrary text rejected.
- Identical input produces identical output; no time, random, locale or network dependency.

## Retired behaviour

`LEGACY_TREND_BANDING_RETIRED = true` is an explicit guard. The engine has no stable/monitor/accelerated labels, no Norwood-to-severity map, no referral text, no 5-ARI logic, no DHT inference, no prediction, no density estimate and no reference range.

## Tests

`lib/tools/engines/tool-061-hair-loss-tracker.test.ts` — 5 tests covering mean/extrema/change, decrease with a null stage, unchanged, rounding/boundaries and determinism/non-mutation. Pipeline tests add strict-input and no-band assertions.
