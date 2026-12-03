# Tool 074 — Evidence Package

**Tool:** `mrx.tool.074-blood-pressure-tracker`  
**Baseline:** `d0e64696e9921bfc46d6460ad44aaea3c46607cb`  
**Source commit:** `5d85f8f2886afe1b6249c13b98fe684b6f56519b`  
**Status:** NOT RELEASED — E3-local — 65 PASS / 1 FAIL_BASELINE / 4 BLOCKED / 1 PENDING (91.55%).

This directory is the independent evidence pack for Tool 074. It contains the R0 baseline hashes and copies, the atomic ledger, contract/engine/UI/GENIUS/privacy evidence, focused and full-regression logs, browser screenshots and CSV, the change-impact matrix and the final closure report.

## Read in this order

1. `tool-074-closure-report.md` — final verdict and open gates.
2. `tool-074-merge-verification.md` — normal merge, parents and check status.
3. `tool-074-atomic-ledger.md` — every requirement and status.
4. `tool-074-r0-crosswalk-2026-12-03.md` — what the legacy tool did.
5. `tool-074-r2-contract-pipeline.md`, `tool-074-r3-engine.md`, `tool-074-r4-ui.md`, `tool-074-r6-genius.md`.
6. `tool-074-privacy-boundary.md`, `tool-074-claims-suppression.md`, `tool-074-release-gates.md`.
7. `tool-074-test-matrix.md`, `tool-074-browser-verification.md`, `tool-074-regression-diff.md`.
8. `tool-074-change-impact-matrix.md`, `tool-074-design-decisions.md`, `tool-074-i18n-parity.md`.

## Reproduce the local checks

Run from the repository root, on the source commit:

```powershell
npx vitest run `
  lib/tools/schemas/tool-074-blood-pressure-tracker.test.ts `
  lib/tools/engines/tool-074-blood-pressure-tracker.test.ts `
  lib/tools/r6/tool-074-blood-pressure-tracker-contract.test.ts `
  lib/tools/r6/tool-074-blood-pressure-tracker-pipeline.test.ts `
  lib/tools/r6/tool-074-blood-pressure-tracker-i18n.test.ts `
  lib/tools/r6/tool-074-blood-pressure-tracker-privacy.test.ts `
  components/tools/tool-074-blood-pressure-tracker.dom.test.tsx `
  lib/tools/adapters/tool-071-075-batch.test.ts `
  lib/tools/r6/manifest.test.ts `
  components/tools/tool-061-080-header-preferences.test.tsx `
  components/smarttools/SmartToolsAIExperience.test.tsx

npx tsc --noEmit
npx eslint <changed source files> --no-warn-ignored
npm run build
```

Browser capture requires a production server on port 3474 and headless Chrome with CDP on port 9225. Run the capture from **this evidence directory**:

```powershell
npm start -- -p 3474
node artifacts/tool-074-capture.mjs .
```

Route check:

```powershell
./artifacts/tool-074-route-check.ps1 -OutFile ./artifacts/tool-074-route-check.json
```

## Integrity

`SHA256SUMS` covers every file in this package except itself. Verify from this directory:

```powershell
Get-Content SHA256SUMS | ForEach-Object {
  $hash, $path = $_ -split '  ', 2
  $actual = (Get-FileHash -Algorithm SHA256 $path).Hash
  if ($actual -ne $hash) { Write-Error "MISMATCH $path" }
}
```

## Honest limits

- E4 independent clinical review, E5 deployment observation, D-C4 legal/source approval, D-CLIN/D-C5 sign-off and W18 are open.
- The full repository has 46 pre-existing failures; the Tool 074 row is FAIL_BASELINE and no new failure was introduced.
- Browser evidence is Chromium-only.
- No production, DB, RLS, migration or AI health-data action was performed.
- A green local build is not release approval.
