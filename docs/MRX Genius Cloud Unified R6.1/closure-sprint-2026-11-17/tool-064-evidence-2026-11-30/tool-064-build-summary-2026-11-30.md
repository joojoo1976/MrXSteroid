# Tool 064 — build, typecheck and lint summary (2026-11-30)

## Production build

| Item | Value |
|---|---|
| Command | `npx next build` |
| Next.js | 15.5.23 |
| Result | success, exit 0 |
| Compile | 88 s |
| Static pages | 505 / 505 |
| Build ID | `jt7jwKjHqiq-iDjcLoXb0` |
| Raw log | `tool-064-build.log` |

The build was run after the 064 source was complete and before the source commit. No build corruption or missing-module error occurred.

## TypeScript

`npx tsc --noEmit` → exit 0, no output. Log: `tsc.log`.

## ESLint

`npx eslint` on:

- `components/tools/tool-064-sperm-production-optimizer.tsx`
- `components/tools/tool-064-sperm-production-optimizer.genius.tsx`
- `lib/tools/schemas/tool-064-sperm-production-optimizer.ts`
- `lib/tools/engines/tool-064-sperm-production-optimizer.ts`
- `lib/tools/r6/tool-064-sperm-production-optimizer-contract.ts`
- `lib/tools/r6/tool-064-sperm-production-optimizer-pipeline.ts`
- `lib/tools/adapters/tool-064-sperm-production-optimizer.ts`

Result: exit 0, 0 errors, 0 warnings. Log: `eslint.log`.

## Route probe

| Route | Status | Bytes |
|---|---:|---:|
| EN canonical | 200 | 89,062 |
| AR canonical | 200 | 92,069 |
| EN legacy flat | 308 → canonical | — |
| followed legacy | 200 | — |

Raw: `route-probe.json`, `route-probe.log`, `route-en.html`, `route-ar.html`.

## Server

`npx next start -p 3102`, ready in 1.3 s. Log: `server-064.log`.

## Caveats

- Browserslist caniuse-lite data is 10 months old (build warning only; no failure).
- The repository's dirty worktree contains unrelated 056/060/061 work. 064 was built from the full worktree, then its commit isolated only the 20 064 files/hunks; the built source matches commit `fb13c81` for all 064-owned files.
