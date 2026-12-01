# Tool 060 — Shared Change Impact Matrix

- **Date:** 2026-11-29
- **Scope:** every file changed outside the 060-owned implementation
- **Rule:** shared edits require a consumer list, regression evidence and a
  before/after hash

## 1. Shared files changed

| File | 060 delta | Pre-existing at R0? | Consumer | Risk | Regression |
|---|---|---|---|---|---|
| `lib/tools/r6/manifest.ts` | Adds `tool-060-5-alpha-conversion-calculator` to `R6_EXEMPT_SLUGS` with a 2-line comment | The file already contained 056–059 exemptions; they are not 060's delta | R6 manifest coverage / generic GENIUS shell | Low: prevents the generic shell from duplicating 060's 12 boxes | 060 GENIUS test, 12-box browser check, build |
| `lib/tools/smartToolsCatalog7.ts` | Replaces only the 060 EN/AR descriptions with the measured-ratio wording | No 060 description change is attributed to this cycle beyond this line; the file also had a pre-existing 056 line change | Catalog listing, SEO description, tool card | Low: copy-only; identity/slug/route untouched | catalog/registry tests, route 200 |
| `lib/tools/adapters/tool-056-060-batch.test.ts` | Updates the 060 case: T=800, DHT=80, same assay; expects 10%, conversion NA, ratio finding, unit % | The file already contained 056–059 closure updates; those are not 060's delta | Shared adapter batch regression | Low: test-only | 5/5 batch cases pass |
| `lib/tools/registry.ts` | **No change** | — | Identity, route, access tier | None | registry test; SHA unchanged |
| `app/smarttools/tool-060-5-alpha-conversion-calculator/page.tsx` | **No change** | — | Legacy redirect | None | 308 probe |

No shared schema, loader, contract, AI client, database, API route, middleware
or deployment file was changed.

## 2. Consumer impact

| Consumer | What it reads | Impact |
|---|---|---|
| Canonical dynamic route | registry row + component | Renders the new 060 component; no interface change |
| Legacy flat route | `permanentRedirect` | Still 308 to canonical; unchanged |
| Catalog card/search | `smartToolsCatalog7.ts` description | New accurate description; title/slug unchanged |
| R6 manifest | exemption set | 060 excluded from generic shell; its own 12 boxes render |
| Adapter batch | `buildDhtConversionOutput` | New ratio expectation; compatibility alias retained |
| Shared header preferences | locale/unit context | 060 consumes, does not mutate |
| Shared AI shell | none | 060 sends no values; panel unchanged |

## 3. Identity preservation

| Property | R0 | Final | Changed? |
|---|---|---|---|
| toolId | `mrx.tool.060-5-alpha-conversion-calculator` | same | No |
| slug | `tool-060-5-alpha-conversion-calculator` | same | No |
| version | `1.0.0` | `1.0.0` | No |
| category | `pharmacokinetics` | same | No |
| order | `760` | `760` | No |
| access tier | `free` | `free` | No |
| canonical route | hierarchical | same | No |

## 4. Test impact

- 42 focused tests pass (including 5 batch cases).
- 49 shared tests pass (header preferences, registry, R5/R6 loaders).
- Full `tsc --noEmit` passes.
- Scoped ESLint: 0 errors.
- Production build: 505/505 static pages.
- Routes: EN 200, AR 200, legacy 308.

The batch run proves the 056–059 cases in the same file still pass; it does not
re-run their full tool suites.

## 5. Data/DB/API impact

None. No schema migration, RLS change, database write, API route, queue, cron,
webhook or third-party paid service was added. No cookies or storage keys were
added for 060 health values.

## 6. Rollback

A blind `git checkout` of the 060 files would restore the fabricated fixed-factor
model and is **not** an acceptable production rollback. If the ratio surface must
be withdrawn, the safe rollback is:

1. remove the canonical route from navigation or serve a maintenance notice;
2. keep the ratio engine/schema (safe) or disable the component;
3. never restore the `0.1` factor, drug factors, bands or confidence;
4. remove the 060 manifest exemption and catalog description only with the route
   decision;
5. re-run focused/shared tests and a build before any redeploy.

No rollback was executed in this cycle. No commit, push, merge or deploy was
performed.

## 7. Verdict

**SHARED IMPACT BOUNDED AND TESTED.** Three low-risk shared files changed, all
with a named consumer and regression. Identity, route, tier and version are
preserved.
