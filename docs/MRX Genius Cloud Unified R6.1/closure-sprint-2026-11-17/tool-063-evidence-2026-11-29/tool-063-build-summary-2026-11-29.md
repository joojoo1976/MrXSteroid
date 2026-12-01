# Tool 063 — build, type and lint summary (2026-11-29)

| Check | Command | Result |
|---|---|---|
| Production build | npx next build | exit 0, Build ID qtrdi23GQiTUKos493euD |
| Static pages | Next build | 505/505 |
| TypeScript | npx tsc --noEmit | exit 0, no diagnostics |
| ESLint (7 source files) | npx eslint … | exit 0, 0 errors, 0 warnings |
| Focused tests | npx vitest run (10 files) | 77/77 passed |

## Build facts

- Build compiled successfully in 52s.
- Canonical EN/AR routes are dynamic and render at request time.
- Legacy flat route builds as a 643 B redirect page.
- No build warning other than the pre-existing stale Browserslist data notice.
- Authoritative log: tool-063-build.log (UTF-8).

## Route probe (production server, port 3102)

| Probe | Result |
|---|---|
| EN canonical | 200, 88,469 bytes, 1 main, 12 boxes, 2 fields |
| AR canonical | 200, 91,177 bytes, dir=rtl, 1 main, 12 boxes, 2 fields |
| Legacy flat slug | 308 to canonical EN |
| Followed legacy | 200 with title |
| Stale projection / percentages | absent |
| AI panel | absent |

Raw values: route-probe.json and route-probe.log.
