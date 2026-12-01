# Tool 056 — R0 Forensic Baseline (before implementation)

**Captured:** 2026-11-25 (baseline recorded 04:14:37Z, first tool edit 06:44Z)
**Branch / HEAD:** `main@898551a3bfb52753e490eb1575cf77074609cbf3` (origin/main identical)
**Working tree:** all Tool 056 work uncommitted (106 modified, 274 untracked, 0 staged)
**Route:** `/smarttools/cycle-management/tool-056-mini-pct-calculator`

Source hashes before any edit are pinned in `tool-056-before-sha256.txt`.
Nothing was reset, cleaned, stashed, checked out, merged, pulled, committed or deployed.

## 1. Identity

| Item | Value |
|---|---|
| Tool ID | `mrx.tool.056-mini-pct-calculator` |
| Title EN / AR | `Mini PCT Calculator` / `حاسبة الـ PCT المصغّرة` |
| Registry | `lib/tools/registry.ts:97`, version `1.0.0`, `Page.MINI_PCT_CALCULATOR`, `stackStatus: 'layered'` |
| Catalog | `lib/tools/smartToolsCatalog7.ts:15`, order 720, `implemented`, `free` |
| Category | `cycle-management` (`lib/tools/categories.ts:139`) |
| Component | `components/tools/tool-056-mini-pct-calculator.tsx` (one file, no GENIUS surface) |
| Engine | `lib/tools/engines/tool-056-mini-pct-calculator.ts` (`planMiniPct`) |
| Schema | `lib/tools/schemas/tool-056-mini-pct-calculator.ts` (input/result/output, non-strict) |
| Adapter | `lib/tools/adapters/tool-056-mini-pct-calculator.ts` |
| Pipeline / contract / genius / component test | **missing** |
| i18n | 13 keys per language |
| Existing tests | engine 3 cases; adapter batch 1 case only |

## 2. Defects found in the pre-change source

1. **Fabricated defaults** — `useState({ compound_class: '19nor', cycle_weeks: 12, last_dose_days_ago: 0 })` produced a full
   "washout / start in / duration" card on first render, without the user entering anything.
2. **Blank coerced to zero** — `const num = (e) => e.target.value === '' ? 0 : Number(e.target.value)`; clearing a field
   silently became `0`.
3. **Invented clinical protocol** — the engine hardcoded `BASE_WASHOUT = { '19nor': 21, aromatizing: 14, oral: 7 }`,
   `+7` days for `cycle_weeks > 8`, `pct_duration_days = 28 + (cycle_weeks >= 12 ? 14 : 0)` and a
   `window-open` band. None of these values has a source, publisher, date or specialist approval.
4. **Treatment advice surface** — the card rendered "Suggested PCT duration" and a window-open highlight, i.e. a
   therapeutic schedule rather than descriptive arithmetic.
5. **Raw machine codes** — `educational_not_a_prescription` and `long_cycle_extended_washout` were rendered verbatim,
   including in Arabic.
6. **Persistence** — `loadDraft` / `saveDraft` / `clearDraft` / `commitDashboardSnapshot`, auto-save every change and a
   "Save to Bio-Dashboard" button that reported false success.
7. **Invented provenance** — the adapter emitted `confidence: 0.85 (manual) / 0.75`,
   `dataQuality: deriveDataQuality(confidence)` and
   `referenceRange: { low: 7, high: 28, unit: 'days', source: 'documented washout windows by compound class' }`.
8. **Weak schemas** — no `.strict()`, no real-calendar-date validation, no descriptive result contract; the output schema
   used `z.any()` for `keyFindings`, `provenance` and `seoLinks`.
9. **No guarded pipeline** — the component imported the engine and the adapter directly, so there was no
   input → engine → result-validation → envelope gate and no negative path.
10. **No five-state machine** — only "input error" text; no EMPTY / PARTIAL / FULL / INVALID / DEGRADED.
11. **No GENIUS-12 / CORE-5 surface** — a single flat card, no compact 5, no C1 parity, no boxes 5–12.
12. **No cross-tool contract** — no link to Tool 032, no freshness rule, no stale action.
13. **No demand for a source** — the UI presented the protocol as established fact with no NOT_AVAILABLE state.
14. **i18n** — 13 keys; no states, validation, safety, GENIUS, CSV or capability text; no parity test.

## 3. What was preserved

- Registry identity, slug, route and category (unchanged).
- Tool 032 relationship (now formalised as manual re-entry, no payload transfer).
- `ToolOutput` envelope compatibility through `lib/tools/contracts.ts`.
- Every historical washout/duration/band value is retained as an audited, suppressed constant
  (`HISTORICAL_MINI_PCT_PROTOCOL`) so the claim inventory can prove it is not computed or rendered.
- Tools 054/055 and all other working-tree files untouched; no Billing/payment/DB/migration change.
