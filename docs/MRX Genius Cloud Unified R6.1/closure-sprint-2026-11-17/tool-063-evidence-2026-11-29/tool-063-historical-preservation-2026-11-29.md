# Tool 063 — historical preservation check (2026-11-29)

Command: node historical-check.cjs from the 062 evidence tooling, with OUT_DIR set to this package.

| Tool | Manifest entries | Evidence entries | Bad total | Bad evidence |
|---|---:|---:|---:|---:|
| 056 | 17 | 17 | 0 | 0 |
| 057 | 35 | 35 | 0 | 0 |
| 058 | 23 | 23 | 0 | 0 |
| 059 | 44 | 27 | 2 | 0 |
| 060 | 39 | 39 | 0 | 0 |
| 061 | 44 | 44 | 0 | 0 |
| Total | 202 | 185 | 2 | 0 |

Result: 185 evidence entries verified, 0 bad evidence entries, exit 0.

The two 059 mismatches are shared-source files (not evidence files) that changed in later cycles. They are pre-existing and were not altered or hidden by this cycle. No historical manifest was edited.

062 is the direct parent commit; its source and evidence are unchanged by 063 except the 061–065 adapter test receiving a 063-only block. The 056–062 scores remain 73.68, 94.87, 94.87, 94.87, 95.06 and 94.51 respectively; none is reused as 063 denominator.

Raw output: historical-056-061-check.json and .log.
