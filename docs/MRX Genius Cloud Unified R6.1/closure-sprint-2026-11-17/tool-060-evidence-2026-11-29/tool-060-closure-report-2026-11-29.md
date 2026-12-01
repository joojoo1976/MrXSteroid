# Tool 060 — R6.1 Closure Report

- **Tool:** `mrx.tool.060-5-alpha-conversion-calculator`
- **Name:** 5-Alpha Conversion Calculator / حاسبة التحويل 5-ألفا
- **Category:** `pharmacokinetics`
- **Version:** `1.0.0` (unchanged)
- **Access tier:** `free` (unchanged)
- **Canonical EN route:** `/smarttools/pharmacokinetics/tool-060-5-alpha-conversion-calculator`
- **Canonical AR route:** `/ar/smarttools/pharmacokinetics/tool-060-5-alpha-conversion-calculator`
- **Date:** 2026-11-29
- **Git HEAD:** `f6bc970fc1084e276ba29d703c4af9aca08b3a53` (no commit created)
- **Decision:** **CYCLE EXECUTED — NOT RELEASED**

## 1. Executive decision

Tool 060's legacy fixed-factor "conversion" model was removed and replaced by a
bounded arithmetic ratio of two **measured** serum concentrations:

```
dht_testosterone_ratio_pct = (dht_ng_dl / testosterone_ng_dl) × 100
```

The tool does not estimate DHT, conversion, enzyme activity, tissue effect,
clinical status, dose, cycle or treatment response. Those claims are recorded at
E0 and suppressed.

The strict result for this cycle is:

| Metric | Value |
|---|---:|
| Total atomic rows | 126 |
| Applicable rows | **81** |
| Not applicable | 45 |
| PASS | **77** |
| PASS_WITH_GAP | 3 |
| PENDING_OWNER | 1 |
| PENDING_RUNTIME | 0 |
| Strict score | **77/81 = 95.06%** |
| Release | **NO** |

The standing 100% PASS(E3+) / applicable standard is **not met**. The denominator
was not reduced, the gaps were not converted to N/A, and the owner gate was not
counted as a pass.

## 2. Why the score is 95.06%, not 100%

Four applicable rows do not count as PASS:

1. `LAYER-GENIUS12-11` — no functional history (W18 retention not approved).
2. `LAYER-GENIUS12-12-RATING` — no approved rating/feedback model.
3. `LAYER-DOMAIN-HM` — no approved clinical DHT/testosterone interpretation
   model (D-C4/D-CLIN absent).
4. `ACC-R6.1-4.a` — owner acceptance/release authorization is PENDING_OWNER.

The first three are genuine capability gaps. The fourth is an authority gate, not
a code defect. None can be closed by a test, screenshot, build or inference.

## 3. What was delivered

| Area | Delivery | Evidence |
|---|---|---|
| Engine | Pure measured-ratio calculation, 2-decimal rounding, no I/O | 5 engine tests; SHA |
| Schemas | Strict input and result; descriptive NA literals | Contract/pipeline tests |
| Pipeline | Strict parse → engine → strict result → descriptive → canonical envelope | 4 pipeline tests; batch |
| Adapter | Compatibility name delegates to guarded pipeline | 5 batch tests |
| UI | Blank start, 3 controls, 5 states, ratio + explicit NA, limitations | 7 component + 1 degraded tests |
| GENIUS-12 | 12 boxes, CORE 2/3/7/9/12, DHT-only what-if, CSV, manual links | 5 genius tests; browser |
| i18n | EN/AR 103 keys each, RTL, localized errors/states/units/reasons | 4 i18n tests; browser |
| Safety | 9 E0 claims suppressed; no dose/band/range/confidence | runtime-negative 6 tests |
| Privacy | Local-only; no health-value persistence or network transfer | privacy report; source scan |
| Shared | Manifest exemption, catalog description, batch 060 case | impact matrix |

## 4. Evidence confidence

| Evidence | Level | Note |
|---|---|---|
| Source + strict schemas + deterministic tests | E3-local | Attributable to this working tree |
| Production build + route 200/308 | E3-local | Local `next start` on port 3102 |
| EN/AR browser screenshots | E3-local | Headless Chrome, 1280/393 |
| E4 authorized deployment | **NOT ACHIEVED** | No SSO/Preview/deployment ID |
| Clinical/conversion validity | **E0** | No model, no sign-off |

**E3-local is not E4 and is not a release.**

## 5. Safety and privacy outcome

- Nine unsupported claims are recorded and suppressed at E0.
- Conversion and clinical fields are literals, never computed.
- No dose, cycle, protocol, diagnosis, band, range, score, probability,
  confidence, recommendation or chart.
- No fabricated estimate on valid input, invalid input or pipeline failure.
- No pre-filled 800/80 values.
- No persistence, auto-draft, dashboard save or cross-session history.
- No health values in URL, cookie, localStorage, API, database or AI call.
- CSV is user-triggered and client-side.
- The shared AI explainer panel remains site-wide; 060 sends it no values.

## 6. Test and build outcome

| Check | Result |
|---|---|
| 060 focused + batch | **42/42 tests, 9/9 files** |
| Shared regression | **49/49 tests, 4/4 files** |
| Total attributable tests | **91** across two runs |
| TypeScript | **exit 0** |
| ESLint | **0 errors**, 9 ignored-test warnings |
| Production build | **exit 0**, 505/505 static pages |
| Routes | EN **200**, AR **200**, legacy **308** |
| Browser | all state/title/ratio/NA/boxes/overflow checks true |
| Mobile | `scrollWidth == clientWidth` at 393 for EN and AR |

A transient parallel-loader timeout in an early combined attempt is disclosed in
the focused test log. The final 060 and shared runs passed separately; no single
91/91 run is claimed.

## 7. Identity and route preservation

| Item | State |
|---|---|
| toolId, slug, version, category, order, tier | unchanged |
| EN/AR canonical routes | 200 |
| Legacy flat route | 308 to canonical |
| Registry file | byte-identical to R0 |
| Legacy redirect file | byte-identical to R0 |

## 8. Open release blockers

- `ACC-R6.1-4.a` owner acceptance: **PENDING_OWNER**.
- D-C4 evidence pack: **OPEN**.
- D-CLIN clinical sign-off: **OPEN**.
- E4 environment/deployment: **OPEN**.
- History/rating/clinical layer gaps: **OPEN**.

The full gate table and decision request are in
`tool-060-open-gates-owner-decisions-2026-11-29.md`.

## 9. What is not claimed

- Not 100%.
- Not released.
- Not clinically validated.
- Not an enzyme-activity or conversion measurement.
- Not E4.
- Not owner-accepted.
- Not committed, pushed, merged, rebased, deployed or migrated.
- Not a full-repository test pass.
- Not a replacement for Tools 056–059, whose reports and SHAs are preserved.

## 10. Artifact index (20 required items)

1. `tool-060-r0-forensic-baseline-2026-11-29.md`
2. `tool-060-r5-history-reconciliation-2026-11-29.md`
3. `tool-060-original-requirements-crosswalk-2026-11-29.md`
4. `tool-060-atomic-requirements-ledger-2026-11-29.md` + `.csv`
5. `tool-060-design-contracts-2026-11-29.md`
6. `tool-060-formula-math-report-2026-11-29.md`
7. `tool-060-engine-report-2026-11-29.md`
8. `tool-060-adapter-pipeline-report-2026-11-29.md`
9. `tool-060-core5-genius12-crosswalk-2026-11-29.md`
10. `tool-060-safety-blocked-claims-2026-11-29.md`
11. `tool-060-privacy-data-flow-2026-11-29.md`
12. `tool-060-focused-test-log-2026-11-29.md` (raw: `test-run.log`)
13. `tool-060-full-test-context-2026-11-29.md` (raw: `shared-test.log`)
14. `tool-060-ts-eslint-build-report-2026-11-29.md` (raw: `tsc-full.log`,
    `eslint-060.log`, `build.log`)
15. `tool-060-browser-evidence-2026-11-29.md` + 6 PNGs +
    `browser-evidence.json`
16. `tool-060-shared-change-impact-matrix-2026-11-29.md`
17. `tool-060-before-after-sha256-2026-11-29.md`
18. `SHA256SUMS`
19. `tool-060-closure-report-2026-11-29.md` (this file)
20. `tool-060-open-gates-owner-decisions-2026-11-29.md`

Supporting raw evidence: `route-probe.json`, `route-en.html`, `route-ar.html`,
`server.log`, `browser-capture.cjs`, `route-probe.cjs`.

## 11. Closure definition

This report closes the **execution cycle**: the bounded implementation, evidence,
ledger, tests, browser checks, hashes and open gates are complete. It does **not**
close the **release gate**. Release remains blocked until the owner and clinical/
deployment authorities act.

## 12. Next action

Owner review of the four blockers. If release is desired, the minimum path is:

1. Accept or reject the measured-ratio scope explicitly.
2. Decide the three layer gaps (close or formally accept).
3. Provide D-C4/D-CLIN decisions if any interpretation is ever requested.
4. Authorize E4 and provide the deployment ID.
5. Re-run final tests/build on the release artifact.

Until then, the 060 status remains **CYCLE EXECUTED — NOT RELEASED** at
**77/81 = 95.06%**.
