# Tool 073 — Change Impact: Canonical Catalog Count

Date: 2026-12-02  
Scope: test expectations only  
Production code changed: **none**

## Trigger

`tests/unit/smartToolsCatalog.test.ts` and `app/smarttools/page.test.tsx` expected the old catalog shape `162 published + 4 planned = 166 identities` and `264` tools. The canonical catalog now reports:

- `getCatalogTools().length = 268`
- implemented (`status !== planned`) = **268**
- planned = **0**

The count was measured directly from `getCatalogTools()` before touching any test. It is not inferred from the failing assertion.

## Files changed

| File | Before | After | Reason |
| --- | --- | --- | --- |
| `tests/unit/smartToolsCatalog.test.ts` | 264 implemented, 4 planned, stale title/header | 268 implemented, 0 planned, matching title/header | align assertions with canonical catalog |
| `app/smarttools/page.test.tsx` | `Search results: 1 of 264 tools` | `Search results: 1 of 268 tools` | align rendered search count |

## Impact

- No component, engine, schema, adapter, registry or catalog entry changed.
- Search/category/sitemap behaviour is unchanged; only the assertions that observe it.
- The result is validated by `logs/catalog-after.log` (10/10) and `logs/regression-scope-after.log` (312/312 across 36 files).
- Atomic ledger row 64 moves `FAIL_BASELINE → PASS`; the denominator remains **71**. The full-repository row remains `FAIL_BASELINE`.

## Risk

Low. If the catalog later grows or the planned roadmap returns, these count assertions will intentionally fail again and must be updated with the same evidence process.
