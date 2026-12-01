# Tool 057 — R0 Forensic Baseline (read-only, before any edit)

**Recorded:** 2026-11-27T09:14:54+02:00  
**Mode:** READ-ONLY. No source, schema, adapter, engine, component, i18n, registry, catalog, route, test or ledger file was modified before this record.  
**Cycle:** R6.1 full cycle for Tool 057 — Free Testosterone Manager  
**Release state at record time:** `NOT_RELEASED`

## 1. Repository identity

| Item | Measured value |
|---|---|
| Working directory | `E:\MrXSteroid-main` |
| Branch | `main` |
| HEAD | `898551a3bfb52753e490eb1575cf77074609cbf3` |
| Upstream divergence (`origin/main...HEAD`) | `0 0` |
| Staged changes | `0` |
| Modified tracked files | `129` |
| Untracked files | `288` |
| Deleted files | `0` |
| Total dirty entries | `417` |
| Tool 057 paths in the dirty set | **none** |
| Node / npm | `v26.12.1` / `11.20.0` |
| Package manager / lockfile | npm; `package-lock.json` (306,245 B); no pnpm/yarn lock |
| Vitest | `4.1.10` (declared `^4.0.18`) |

The working tree is the source of truth. HEAD is clean against `origin/main`; the 417 dirty
entries belong to unrelated tools and pre-existing work and were not touched. An earlier
session reading of `402` dirty entries is superseded by this measured `417`; the difference is
pre-existing repository activity, not this cycle (no file was written before this record).

## 2. Canonical identity (must not change)

| Item | Value | Source |
|---|---|---|
| Tool ID | `mrx.tool.057-free-testosterone-manager` | `lib/tools/registry.ts:98` |
| Slug | `tool-057-free-testosterone-manager` | registry |
| Title EN / AR | `Free Testosterone Manager` / `مدير التستوستيرون الحر` | registry |
| Category | `hormonal-health` | `lib/tools/categories.ts:140` |
| Canonical EN route | `/smarttools/hormonal-health/tool-057-free-testosterone-manager` | catalog href + `app/smarttools/[category]/[tool]/page.tsx` |
| Canonical AR route | `/ar/smarttools/hormonal-health/tool-057-free-testosterone-manager` | `middleware.ts` `/ar/*` rewrite (E2 static) |
| Legacy flat route | `/smarttools/tool-057-free-testosterone-manager` → permanent redirect | `app/smarttools/tool-057-free-testosterone-manager/page.tsx`, `lib/legacy-routes.ts:119` |
| Catalog row | `lib/tools/smartToolsCatalog7.ts:16` — order 730, `implemented`, `free` | catalog |
| Registry version / tier | `1.0.0` / `free` / `stackStatus: 'layered'` | registry |
| Page enum | `Page.FREE_TESTOSTERONE_MANAGER` | `shared/types/types.ts:134` |
| R6 manifest | **not** in `R6_EXEMPT_SLUGS` → generic `R6ToolShell` wraps the component today | `lib/tools/r6/manifest.ts:38-59` |

Identity, route, registry, catalog and category were not modified in this cycle.

## 3. Source inventory and before-SHA-256

| File | Bytes | SHA-256 (before) |
|---|---:|---|
| `lib/tools/engines/tool-057-free-testosterone-manager.ts` | 1,956 | `6e0cf3e715cfae7d9bd1da3182482cc0174ac8fae2f76f82fb5e9d917f62b129` |
| `lib/tools/engines/tool-057-free-testosterone-manager.test.ts` | 1,574 | `854270d25e6de06e7f58cb575af4e01ede0e2abb190cfc9630c33da92a6b02ff` |
| `lib/tools/schemas/tool-057-free-testosterone-manager.ts` | 1,124 | `e471144a6ae943056817d7c40cf77d2ca6a6fd8bc42b057b7493318e774e67fe` |
| `lib/tools/adapters/tool-057-free-testosterone-manager.ts` | 3,035 | `921db1d37c3b5c0ab882eff7e778186fa0b947a82a48093cd8cdf45040596e52` |
| `components/tools/tool-057-free-testosterone-manager.tsx` | 9,206 | `b1f9b8f6e26439a3a43e675eece74211dc496fe33eb274f114de689a9ff8b399` |
| `i18n/tool-057-free-testosterone-manager.json` | 1,093 | `a2dc811e950b7d81b8680f65ebbe24af7f044465d6728d78f64889c8e2dbcedc` |
| `lib/tools/adapters/tool-056-060-batch.test.ts` (shared) | 3,843 | `a34734edcd57f978a4393732ad96791bbbe63727c9034654fa74bb771cf14513` |
| `components/tools/tool-041-060-header-preferences.test.tsx` (shared) | 4,154 | `e3e161f955736c2b42dd2787f3275a85e1a8e28b909435b2414372cda6cdd052` |
| `lib/tools/r6/p03-runtime-negative-coverage.test.ts` (shared) | 10,803 | `a755a7d3c016ac5ea38c4c6d891ba294a6c7172ba11d6d3c8aa193442753ecca` |

Absent before this cycle: contract module, pipeline module, GENIUS component, component test,
contract test, pipeline test, i18n evidence test, any 057 evidence package, any 057 ledger.

## 4. Pre-change behaviour (source-observed)

| Layer | Observed implementation |
|---|---|
| Engine | `estimateFreeTestosterone` — `free = total / (1 + K_SHBG·[SHBG] + K_alb·[albumin_mol])` with `K_SHBG = 1e9`, `K_ALBUMIN = 3.6e4`, `ALBUMIN_MW = 66441`, `T_NG_DL_TO_NMOL = 0.0347`, `NMOL_TO_PG_ML = 288.4`. Emits `band` from 1.5 % / 2.5 % and two SHBG context warnings. |
| Schema | `z.object` (non-strict) input with finite/min/max; result carries `band` + `warnings: string[]`; `FreeTestosteroneOutputSchema` uses `z.any()` for `keyFindings`, `provenance`, `seoLinks`. |
| Adapter | `buildFreeTestosteroneOutput(rawInput, options)` calls the engine directly, invents `confidence 0.85/0.75`, `deriveDataQuality`, and `referenceRange { low: 15, high: 50, unit: 'pg/mL', source: 'published free-testosterone educational range' }`. |
| Component | Prefilled `{500, 30, 4.2}`; `num()` maps `''` → `0`; `loadDraft`/`saveDraft` auto-draft; `commitDashboardSnapshot` + “Saved to Bio-Dashboard”; fake `1970-01-01T00:00:00.000Z` timestamps; direct engine call; colour-coded `BAND_COLOR`; raw machine codes rendered; structured AI context `<details>`; no five states, no GENIUS-12, no CORE-5. |
| i18n | 9 EN / 9 AR keys; no state, error, safety, box, CSV or capability strings. |

## 5. Confirmed deviations (register)

| ID | Deviation | Evidence | Class |
|---|---|---|---|
| D-057-01 | Formula is **not** the published Vermeulen/Ho equation. It omits the albumin binding-capacity form `N = 0.5217·A + 1` and the quadratic closed form, and its denominator omits the free-fraction `+1`. | engine lines 22-38 | CRITICAL (math) |
| D-057-02 | The engine labels itself “Vermeulen simplified” while mixing a molar albumin concentration (`66441 g/mol`) with an association constant, so the albumin term has no single coherent model. | engine lines 23-34 | CRITICAL (math) |
| D-057-03 | No independent golden case exists; the 3 engine tests pin the deviating numbers (93.1 pg/mL, 1.9 %). | engine test | HIGH |
| D-057-04 | Clinical banding at 1.5 % / 2.5 % with no approved source; presented as a coloured classification. | engine 40-44, component 18/93-95 | HIGH |
| D-057-05 | SHBG 20 / 55 context thresholds with no approved source; emitted as raw codes. | engine 40-41 | HIGH |
| D-057-06 | Invented provenance: `confidence 0.85/0.75`, `deriveDataQuality`, unsourced `referenceRange 15–50 pg/mL`. | adapter 32-45 | HIGH |
| D-057-07 | Fabricated defaults `{500, 30, 4.2}` produce a full result on first render. | component 24 | HIGH |
| D-057-08 | Blank numeric input coerced to `0` (`num()`), which is both invalid and clinically meaningless. | component 17 | HIGH |
| D-057-09 | Persistence: auto draft save/load, dashboard snapshot commit, false success status — W18 not approved. | component 8, 32-35, 49-55, 57-67 | HIGH |
| D-057-10 | Fake epoch timestamps `1970-01-01T00:00:00.000Z` used as real calculation provenance. | component 42, 61 | MEDIUM |
| D-057-11 | Weak schemas: non-strict input, `band`/`warnings` in the result, `z.any()` in the output contract. | schema 7-38 | HIGH |
| D-057-12 | No guarded pipeline: the component calls the engine and adapter directly; no negative path, no result-schema gate, no envelope guard. | component 6-7, 38, 43 | HIGH |
| D-057-13 | No five-state machine, no GENIUS-12, no CORE-5, no capability contract, no NOT_AVAILABLE source state. | component | HIGH |
| D-057-14 | Raw machine codes and English fragments reach both locales; 9-key i18n. | component 99-101, i18n | MEDIUM |
| D-057-15 | Scope/evidence drift: the 2026-11-20 audit recorded the primary file SHA-256 as `B1F9…` — that hash is the **component only**, not the tool. The R5 dossier recorded “tests 1 / 6 numeric assertions”, while 3 test files exist and 28 tests pass. | audit M; dossier | LOW (record-only) |

## 6. Mathematical baseline (independent hand calculation)

Published closed form (Vermeulen 1999; Ho et al. 2006), with `T`, `S` in nmol/L and `A` in g/L:

```
N  = 0.5217·A + 1
FT = (T − N − S + sqrt((N + S − T)^2 + 4·N·T)) / (2·N)
```

For `T = 500 ng/dL = 17.33583 nmol/L` (`10 / 288.42`), `S = 30 nmol/L`, `A = 42 g/L`:

| Quantity | Published form | Current engine |
|---|---:|---:|
| `N` | 22.9114 | 52.75 (implicit) |
| Free T (nmol/L) | 0.3895608 | 0.32285 |
| Free T (pg/mL) | **112.4** | **93.1** |
| Free/total % | **2.2471** | **1.9** |

The current engine understates free T by ≈17.2 % at the reference point and can cross its own
band boundary because of the error. This is a mathematical defect, not a rounding difference.

## 7. Test baseline (executed, before any edit)

```
npx vitest run lib/tools/engines/tool-057-free-testosterone-manager.test.ts \
  lib/tools/adapters/tool-056-060-batch.test.ts \
  components/tools/tool-041-060-header-preferences.test.tsx
```

Result: **3 files / 28 tests PASS** (engine 3, batch 5, header-preferences 20), 7.90 s.
These tests pin the deviating values, so they must be re-proven, not preserved blindly.

## 8. Prior reports adopted as background (not re-opened)

| Report | Finding adopted |
|---|---|
| `TOOL-057-R6.1-FORENSIC-AUDIT.md` (2026-11-20) | `PARTIAL`; denominator not established; Preview/Deployment `NOT_VERIFIED`; Source SHA HEAD `37f047a4` |
| Tool 039 profile / `TOOL-039-ACCEPTANCE.md` | engineering benchmark only; no 039 domain feature is transferred |
| Tool 054 cycle | preserved, not modified |
| Tool 055 cycle | `57/77 = 74.03 %` E3, `NOT_RELEASED`, not modified |
| Tool 056 cycle | `56/76 = 73.68 %` E3, `NOT_RELEASED`, closure template adopted |
| R5 dossier §057 | purpose, inputs, outputs, 5 strengths, 5 gaps, 10 proposals recovered verbatim |

## 9. Open external gates (unchanged by any code work)

| Gate | Status |
|---|---|
| D-C4 approved formula/clinical source pack | OPEN — bibliographic citation is not an approved pack |
| D-C5 / D-CLIN referral + clinical wording | OPEN |
| D-W18 history / persistence / rating | OPEN — no storage permitted |
| D-P03 shared runtime-negative gate | structural only; superseded shared hash recorded |
| Authorized SSO + Preview + Deployment ID + live URL | NOT_AVAILABLE — E4 impossible in this cycle |
| Owner acceptance `C=APPROVED` | NOT_DECISIONED — never inferred |

## 10. R1 denominator position

No owner-approved Tool 057 atomic denominator exists. This cycle therefore builds a
Tool-057-specific ledger from the R6.1 standard clause set (the same clause taxonomy already
used by Tools 055/056), re-evaluates every clause for 057 applicability, and marks the
denominator `PROPOSED_PENDING_OWNER_APPROVAL`. The 039 `123`-row ledger, the 055 `77`-row
denominator and the 056 `76`-row denominator are **not** adopted for 057, and no row is counted
as PASS without an executed E3 evidence path.
