# Tool 065 — build, typecheck and lint summary (2026-12-01)

## Production build

| Item | Value |
|---|---|
| Command | `npx next build` |
| Next.js | 15.5.23 |
| Result | success, exit 0 |
| Compile | 2.3 min |
| Static pages | 505 / 505 |
| Build ID | `xoZ2Q3QO8Ya3N1W20QPj6` |
| Raw log | `build.log` |

The build was run after the 065 source was complete and before the source commit. No type or missing-module error occurred.

## TypeScript

`npx tsc --noEmit` → exit 0, no output. Log: `tsc.log`.

## ESLint

`npx eslint` on:

- `components/tools/tool-065-aromatase-conversion-calculator.tsx`
- `components/tools/tool-065-aromatase-conversion-calculator.genius.tsx`
- `lib/tools/schemas/tool-065-aromatase-conversion-calculator.ts`
- `lib/tools/engines/tool-065-aromatase-conversion-calculator.ts`
- `lib/tools/r6/tool-065-aromatase-conversion-calculator-contract.ts`
- `lib/tools/r6/tool-065-aromatase-conversion-calculator-pipeline.ts`
- `lib/tools/adapters/tool-065-aromatase-conversion-calculator.ts`

Result: exit 0, 0 errors, 0 warnings. Log: `eslint.log`.

## Route probe

| Route | Status | Bytes |
|---|---:|---:|
| EN canonical | 200 | 88,832 |
| AR canonical | 200 | 91,584 |
| EN legacy flat | 308 → canonical | — |
| followed legacy | 200 | — |

Raw: `route-probe.json`, `route-probe.log`, `route-en.html`, `route-ar.html`.

## Server

`npx next start -p 3102`, ready in 1.7 s. Log: `server-065.log`.

## Caveats

- Browserslist caniuse-lite data is stale (build warning only; no failure).
- The repository's dirty worktree contains unrelated 056/060/061 work. 065 was built from the full worktree, then its source commit isolated only the 20 065 files/hunks; the built 065 source matches commit `9ff01064` for all 065-owned files.
- Browser evidence was captured from that production server after the build.

