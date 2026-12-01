# Tool 068 — static gates

## Commands and results

| Gate | Command | Result | Log |
|---|---|---|---|
| TypeScript | npx tsc --noEmit | exit 0 | tsc.log |
| ESLint | npx eslint <10 changed source files> | exit 0 | eslint.log |
| Production build | npx next build | compiled successfully | next-build.log |
| Whitespace | git diff --check fac04ca..HEAD | empty | static-scan.log |
| Prohibited implementation scan | 20 patterns across 10 source files | 0 hits | static-scan.log |
| Route probe | Node fetch, manual redirects | 4/4 expected | route-probe.json |
| Browser matrix | CDP, 20 screenshots | 0 failures | browser-evidence.json |

## Build

- Next.js 15.5.23.
- BUILD_ID: WZXfgROOD5k_r0OyM7wGy.
- All routes compiled, including /smarttools/medical-monitoring/tool-068-gynecomastia-tracker.
- The build log also contains a stale browserslist warning and the standard environment-configuration console message; neither is a compile or page exception.

## ESLint scope

The repository ESLint configuration ignores test files. The ten changed production source files were linted with exit 0. Test files were typechecked by tsc and executed by Vitest.

## Static scan

The scan covered the component, Genius UI, adapter, engine, contract, pipeline, schema, catalog, manifest and AI suppression. Removed tokens, storage APIs, draft APIs, AI APIs, network calls, z.any and the 1970 placeholder all returned zero implementation hits.

The claim register and test files are intentionally outside the scan because they record the suppressed tokens and assert their rejection.

## Boundary

All gates are local. No E4 hosted runtime, E5 release, owner acceptance or clinical validation is claimed.
