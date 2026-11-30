# Tool 062 — Historical Preservation Check 056–061 (2026-11-29)

**Rule:** Tools 056–061 are sealed. The 062 cycle must not reopen, re-execute, alter or delete their evidence, scores, denominators or source claims.

**Result:** **185 manifest entries verified, 0 evidence mismatches.** No historical evidence file was edited or removed by this cycle.

## 1. Verification method

For each prior evidence package, its own manifest was parsed and every listed file was hashed with SHA-256 and compared. Manifests use different path conventions, so a path is resolved relative to the package first and then relative to the repository root; this is a path-resolution aid, not a hash exception.

```text
node historical-check.cjs
```

Artifacts: `historical-check.cjs`, `historical-056-061-check.log`, `historical-056-061-check.json`.

## 2. Results

| Tool | Manifest entries | Evidence entries checked | Evidence mismatches | Shared-source mismatches |
|---|---:|---:|---:|---:|
| 056 | 17 | 17 | 0 | 0 |
| 057 | 35 | 35 | 0 | 0 |
| 058 | 23 | 23 | 0 | 0 |
| 059 | 44 | 27 | **0** | **2** |
| 060 | 39 | 39 | 0 | 0 |
| 061 | 44 | 44 | 0 | 0 |
| **Total** | **202** | **185** | **0** | **2** |

The 059 manifest also hashes two repository source files. They differ from the 059 record because later cycles changed them, not because 059 evidence changed:

| Shared source | Why it differs |
|---|---|
| `lib/tools/adapters/tool-056-060-batch.test.ts` | Updated by later tool cycles after 059 |
| `lib/tools/r6/manifest.ts` | Updated by 061 and 062 (062 adds its exemption) |

All 27 files inside `tool-059-evidence-2026-11-28` match their recorded hashes.

## 3. What was not touched

- No 056–061 evidence file, screenshot, log, ledger, closure or manifest was edited.
- No 056–061 source file was reverted or restored to make a hash pass.
- No historical score or denominator was reused for 062.
- 056 = 73.68%, 057/058/059 = 94.87%, 060 = 95.06%, 061 = 96.05% remain historical facts only.
- 061 remains **78 ledger rows, 2 N/A, 76 applicable, 73 PASS, 3 PASS_WITH_GAP, 96.05%, E3-local, NOT RELEASED**.

## 4. Interpretation

The two 059 shared-source mismatches are expected cumulative drift from later cycles. They do **not** invalidate 059's evidence package, which is byte-identical. The 062 closure therefore preserves the historical record without claiming that all repository shared files are frozen; shared files continue to evolve under later approved cycles.

This check is read-only. No commit, reset, clean or checkout was used to produce it.
