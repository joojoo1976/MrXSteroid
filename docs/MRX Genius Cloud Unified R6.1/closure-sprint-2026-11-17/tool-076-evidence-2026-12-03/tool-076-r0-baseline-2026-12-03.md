# Tool 076 — R0 Read-Only Baseline (2026-12-03)

**Tool:** `mrx.tool.076-blood-viscosity-calculator`  
**Remote main at R0:** `dfef7933e3524aad93a1bfafdb2331dc0ff678a1`  
**Audit worktree:** `E:\MrXSteroid-worktrees\tool076-build`  
**Branch:** `feat/tool-076-blood-viscosity-calculator`  
**Working tree at capture:** clean; no tracked, staged or untracked changes in the delivery scope.

This R0 is a fresh read-only capture at the actual remote main HEAD. The Tool 076 forensic audit dated **2026-11-20** was performed at `37f047a4105d078b22edea2c857bf35aefdbdc7f`; it is treated as historical context, not as the current baseline.

## 1. Source inventory and hashes

| # | Path | Bytes | Lines | SHA-256 |
|---|---|---:|---:|---|
| 1 | `components/tools/tool-076-blood-viscosity-calculator.tsx` | 10,408 | 151 | `578C059EC976D9691F64E4B24E5AE0BDE52FF83148ABFFE80861AEEAFF72B71F` |
| 2 | `i18n/tool-076-blood-viscosity-calculator.json` | 1,759 | 33 | `78553E956E456632DA62CA68BDF4D8BAC88566959EACDE6B95AC554360113C7B` |
| 3 | `lib/tools/adapters/tool-076-080-batch.test.ts` | 3,673 | 92 | `2552AFA39EB29AB1D4D49DB4FE54F7AD4B94285808A2816B06E42288886BB931` |
| 4 | `lib/tools/adapters/tool-076-blood-viscosity-calculator.ts` | 3,275 | 94 | `A0F0621F49830F3C883CFBE4F2F29756989BFFCB2AC2253D737E0A73A15ABC03` |
| 5 | `lib/tools/engines/tool-076-blood-viscosity-calculator.test.ts` | 1,261 | 33 | `EE48F32256165746A453E13CB40A866382B166BD1CDF357B082AD43390BF848B` |
| 6 | `lib/tools/engines/tool-076-blood-viscosity-calculator.ts` | 3,259 | 87 | `7048477492C75BBA9E8D60E0F80875EE9C697880DD4169F857D113AC7B6B3560` |
| 7 | `lib/tools/schemas/tool-076-blood-viscosity-calculator.ts` | 1,224 | 38 | `1627A917DC0A3F9DEE36186BEA6C41B62AE43B49F7314DF54EB82FF0B90BE5D7` |

Related identity and routing files are hashed in `artifacts/tool-076-r0-hashes.json`.

## 2. Identity, route and registry

| Field | Observed value |
|---|---|
| Tool ID | `mrx.tool.076-blood-viscosity-calculator` |
| Slug | `tool-076-blood-viscosity-calculator` |
| Version | `1.0.0` |
| Title EN / AR | Blood Viscosity Calculator / حاسبة لزوجة الدم |
| Category | `medical-monitoring` |
| Registry route | `/smarttools/medical-monitoring/tool-076-blood-viscosity-calculator` |
| Catalog status | `implemented` |
| Legacy route | `/smarttools/tool-076-blood-viscosity-calculator` |
| Access tier | `free` |
| Registry order | 920 |
| Stack status | `layered` |

The route is the canonical dynamic route. Tool 076 is not a planned placeholder. No route, registry or catalog change is made in this blocked cycle.

## 3. Current implementation shape

| Layer | Path | Observed state |
|---|---|---|
| Component | `components/tools/tool-076-blood-viscosity-calculator.tsx` | Defaults to HCT 44, total protein 7.0, hydration `adequate`, androgen `false`; auto-draft; Bio-Dashboard save; AI context; raw JSON `pre`; no GENIUS-12 renderer |
| Engine | `lib/tools/engines/tool-076-blood-viscosity-calculator.ts` | `1.45 * exp(0.0225 * HCT)`; protein, hydration and androgen adjustments; 0–100 score; four bands; fixed 3.5–4.5 cP provenance range |
| Schema | `lib/tools/schemas/tool-076-blood-viscosity-calculator.ts` | Input bounds; output fields include score, band and synthetic cP; `keyFindings`, `provenance`, `seoLinks` are `z.any()` |
| Adapter | `lib/tools/adapters/tool-076-blood-viscosity-calculator.ts` | Direct engine call; confidence 0.8/0.7; fixed reference range; score/band findings |
| Pipeline | **absent** | No `lib/tools/r6/tool-076-*` file exists |
| GENIUS-12 | **absent** | No `tool-076-*.genius.tsx`; no CORE-5 marker |
| i18n | `i18n/tool-076-blood-viscosity-calculator.json` | 13 EN / 13 AR keys; includes score, cP, band and warning copy |

## 4. Discovered tests and baseline execution

| Test file | Scope | Baseline result |
|---|---|---|
| `lib/tools/engines/tool-076-blood-viscosity-calculator.test.ts` | 2 legacy engine tests | pass |
| `lib/tools/adapters/tool-076-080-batch.test.ts` | shared 076–080 adapter wrappers | pass |
| `components/tools/tool-061-080-header-preferences.test.tsx` | shared header/preferences behavior | pass |

Fresh read-only command:

```text
npx vitest run lib/tools/engines/tool-076-blood-viscosity-calculator.test.ts lib/tools/adapters/tool-076-080-batch.test.ts components/tools/tool-061-080-header-preferences.test.tsx
Test Files  3 passed (3)
Tests       25 passed (25)
EXIT_CODE=0
```

These are **baseline execution facts**, not acceptance of the fabricated outputs. The two engine tests only assert that a band is produced and a value falls in a range; they do not validate a published model or a measurement method.

## 5. Historical evidence reconciliation

| Historical source | Recorded state | Current relevance |
|---|---|---|
| `docs/MRX Genius Cloud Unified R6.1/smarttools-comprehensive-audit-2026-11-20/individual-tools/TOOL-076-R6.1-FORENSIC-AUDIT.md` | Audit at `37f047a4`; public identity, route, component/engine/schema observed; pipeline and GENIUS-12 `NOT_FOUND`; 0 E3+ requirement rows | Historical context only; not a current baseline |
| Same audit, primary source SHA | `5048B421978EFB18B1DFFFDF9D9FAE570D03DC94A6F082034BD01706FB0FAFE8` | Current engine hash is `7048477492C75BBA9E8D60E0F80875EE9C697880DD4169F857D113AC7B6B3560`; source changed since that audit |
| `R5_255_TOOL_DOSSIERS_MEDICAL_MONITORING.md` §076 | Formula status `NOT RUN`; 2 tests; no numeric assertion against a reference; AI result context absent; no measurement provenance | Confirms the source and test gap |
| `SMARTTOOLS_SOURCE_PROVENANCE_CROSSWALK.csv` row 076 | `NO_NUMBERED_SOURCE_DOCUMENT_FOUND`; 0 numbered sources | No approved Tool 076 source pack exists |
| `R5_255_TOOL_EXECUTION_PLAN.md` | B37 contains 074–076 and is `BLOCKED` pending “Batch 36 accepted”; B36 itself is `BLOCKED` | The implementation gate is not satisfied; see `tool-076-implementation-gate.md` |

## 6. Shared dependencies observed

The current component imports:

- `useToolDisplayPreferences` — locale/unit preference;
- `toolLogAdapter` — auto-draft, Bio-Dashboard, AI context;
- `registry` / `getToolNeighbors` — identity and navigation;
- `BloodViscosityInputSchema` — input validation;
- `pickToolI18n` — EN/AR copy.

No network call is made by the engine. The component nevertheless persists drafts and commits dashboard snapshots, which is the privacy problem recorded in R5.

## 7. R0 conclusion

The current Tool 076 is a deterministic but **unsourced and overclaiming** estimator. It presents a synthetic cP value, a 0–100 relative score, four clinical bands, a fixed reference range, a confidence value and an androgen-derived thrombotic warning without a source-approved measurement model. It also starts with patient-like defaults and persists health inputs.

No production file is modified in this R0. The implementation gate is recorded as **BLOCKED**, so no guarded rewrite is started.

**R0 status:** COMPLETE — read-only.  
**Implementation gate:** BLOCKED — Batch 36 not accepted, no waiver found.
