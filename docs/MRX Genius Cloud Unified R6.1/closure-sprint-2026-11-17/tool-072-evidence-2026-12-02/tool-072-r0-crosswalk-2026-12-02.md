# Tool 072 — R0 Discovery, Source Review and Crosswalk

| Field | Value |
|---|---|
| Tool | Tool 072 — Systemic Inflammation Calculator |
| Canonical ID / slug | `mrx.tool.072-systemic-inflammation-calculator` / `tool-072-systemic-inflammation-calculator` |
| Category / canonical route | `medical-monitoring` / `/smarttools/medical-monitoring/tool-072-systemic-inflammation-calculator` |
| Baseline | `main` = `1c48fe57f5084a9df45de736f8f09eb8b56c69de` (Tool 071 closure merge) |
| Worktree / branch | `E:\MrXSteroid-worktrees\tool072-build` / `feat/tool-072-systemic-inflammation` |
| Next tool | `mrx.tool.073-immune-system-optimizer` |
| R0 captured | 2026-12-02T02:51:41.481Z |
| Outcome | Descriptive observation record. No approved inflammation model. Clinical outputs suppressed. |

## 1. Authority and scope

This R0 reconciles, without deleting or silently overwriting prior records:

1. the Tool 072 implementation present on `main`;
2. the historical Tool 201 record-only classification `D`;
3. R5 Execution Plan batch `B36`, previously `BLOCKED`;
4. newer Tool 072 directives received after R5;
5. the original R6.1 pipeline and the Tool 039 engineering benchmark.

No historical claim is accepted merely because an engine returned it. No source is invented to preserve a legacy constant. The Tool 071 descriptive-record pattern is the closest approved precedent on `main`.

## 2. R0 baseline hashes

Primary files are copied byte-for-byte under `artifacts/tool-072-r0-source/`. Shared files are hashed but not copied.

| File | Role | Bytes | SHA-256 |
|---|---|---:|---|
| `components/tools/tool-072-systemic-inflammation-calculator.tsx` | primary | 10782 | `99E6E5344B3DDCAEA44DB1C09686BFB7BCA29EB1CB8C9F9598E24AA25FEC8149` |
| `lib/tools/engines/tool-072-systemic-inflammation-calculator.ts` | primary | 2750 | `5263A943365F42133080139202EF4987EF05494B1065852CEB7FB53C91CC595D` |
| `lib/tools/schemas/tool-072-systemic-inflammation-calculator.ts` | primary | 1323 | `D701351AACF2AE75D9661D1821310A17685A0CE3B0AAE7492C83E9761A21195F` |
| `lib/tools/adapters/tool-072-systemic-inflammation-calculator.ts` | primary | 3402 | `D969297197AAC9FD294E66D97F515714958DB31DD109220F2CBE7F10E33127A9` |
| `lib/tools/engines/tool-072-systemic-inflammation-calculator.test.ts` | primary | 1813 | `9F2B9BC5C06E28EAC8C666DB6C4DB94B78E49D2B155C3F296672C34DF767F7D8` |
| `i18n/tool-072-systemic-inflammation-calculator.json` | primary | 1712 | `C8B192C16E3AF320F51690EEBD7F2551654B11B1AA1A21CF9A3B4B5B1346EAF6` |
| `app/smarttools/tool-072-systemic-inflammation-calculator/page.tsx` | primary | 384 | `EC514E7566FB5122CA55BE2514BE2004747067FD8184910BEE947ECC95DECA74` |
| `lib/tools/smartToolsCatalog7.ts` | shared | 18341 | `ED0ADC45F05957DA5E521902EE43A7889256CC4B6EABD032669DDD27F232893B` |
| `lib/tools/registry.ts` | shared | 107157 | `39891CB920E35838C93F899E6EB6EA5461AC4B1567AB55814957178F74B2F638` |
| `lib/tools/categories.ts` | shared | 23042 | `43F6AFB05417DD8182482CDA12374DB12DB45DE86DDCFE60679FD6C62B4E2938` |
| `components/tools/tool-061-080-header-preferences.test.tsx` | shared | 3929 | `3BA3F706D0B419A0505AD46ED8A18B16687FDAC8FF934C3E6B0D83794F0C09F9` |
| `lib/tools/adapters/tool-071-075-batch.test.ts` | shared | 3702 | `A8E3DACBEBF4C3E84183FFB08F9CE6A17480BCB1FEEA96F4D5A255BBC29C29A6` |

Machine-readable copy: `tool-072-r0-hashes.json` (12 files, 7 primary, 5 shared).

## 3. Historical conflict reconciliation

### 3.1 Tool 201 classification `D`

`docs/MrXSteroid_Genius_Intelligence_V4.0/MRX_255_RECORD_ONLY_TOOL_CLASSIFICATION.md` line 44 classifies `tool-201-systemic-inflammation` as `D` with the instruction: **“No inflammation estimate or diagnosis.”**

This is a record-only classification of a different historical slug. It is not a clinical model, threshold source or approval for Tool 072. It does, however, establish that the programme had already decided a systemic-inflammation record must not estimate inflammation. The legacy Tool 072 score contradicts that decision. R0 therefore treats the `D` classification as a **constraint**, not as evidence that the legacy formula was valid, and not as proof that the current Tool 072 is acceptable without review.

### 3.2 R5 batch `B36` was `BLOCKED`

`docs/MrXSteroid_Genius_Intelligence_V4.0/R5_255_TOOL_EXECUTION_PLAN.md` line 86 places Tools 071–073 in `B36`, depends on **Batch 35 accepted**, and marks the batch `BLOCKED`. The dependency is a sequencing gate, not a clinical approval. Batch 35 (Tools 068–070) and Tool 071 are closed on `main`; that removes the sequencing blocker. It does **not** accept Tool 072, approve its formula, or authorize a release.

### 3.3 R5 dossier status

`R5_255_TOOL_DOSSIERS_MEDICAL_MONITORING.md` lines 1085–1124 record Tool 072 as `PARTIAL`, with a formula that was **NOT RUN**, no independent golden case, raw JSON as primary output, no what-if, no typed AI result context, non-strict schema and 11 i18n keys. R5 proposals P1–P10 are treated as proposals, not approved requirements.

### 3.4 Forensic audit status

`TOOL-072-R6.1-FORENSIC-AUDIT.md` records `PARTIAL`, E2 static evidence only, 0 E3+ rows, no pipeline file, no GENIUS-12/CORE-5 markers, formula `NOT_VERIFIED`, browser `NOT_RUN`, and no owner acceptance. It is a defect inventory, not acceptance evidence.

### 3.5 Identity reconciliation

`SMARTTOOLS_252_IDENTITY_RECONCILIATION_AUDIT.md` line 253 records the historical identity conflict between Tool 201 `systemic-inflammation` and Tool 072 `tool-072-systemic-inflammation-calculator`. The canonical identity is the registry entry `mrx.tool.072-systemic-inflammation-calculator`. The Tool 201 record-only note is not merged into this tool and does not inherit its `D` classification automatically; its **no-estimate rule** is applied by this R0.

## 4. Source and unit review

No clinical source pack was approved at R0. Every input is therefore limited to an exact descriptive echo.

| Input | Legacy use | Problem found | New treatment |
|---|---|---|---|
| `hs_crp_mg_l` (mg/L, optional, 0.1–30 form limit) | `<1.0 optimal`; `1.0–3.0` +25 moderate cardiovascular risk; `>3.0` +45 high systemic risk | No assay, method, population, unit conversion or decision threshold was cited. The form limits are not a reference range. A missing test was treated as a normal baseline. | Optional exact echo; missing remains `null`; `crp_context = NOT_AVAILABLE`; no interpretation. |
| `waist_circumference_cm` (cm, 60–150 form limit) | `>=102` +25 “visceral cytokine source”; `>=94` +15 | A waist measurement is not a direct inflammation measurement and the cut-offs had no approved population/source. | Exact echo; no points, band or cytokine claim. |
| `sleep_hours_per_night` (hours/night, 3–12 form limit) | `<6` +15 “sleep debt” | Sleep duration is not a direct systemic-inflammation measurement; the penalty had no approved source. | Exact echo; no points or inflammatory interpretation. |
| `smoker_or_heavy_alcohol` (boolean) | +20 “fuels systemic cytokines” | Self-report is not a measured cytokine value; “heavy alcohol” was undefined. | Exact echo as a self-report; no points or causal claim. |
| `chronic_joint_pain` (boolean) | +10 | Pain is a symptom report, not an inflammation measurement or diagnosis. | Exact echo as a self-report; no points or diagnosis. |

**Unit decision:** this release records and displays metric units only (`cm`, `hours/night`, `mg/L`). The global display preference is preserved in the envelope, but no imperial conversion is applied; the UI shows an explicit metric-only note when the preference is imperial. No value is silently rescaled.

## 5. Formula decision

The legacy formula was:

`10 + CRP points + waist points + sleep points + smoker/alcohol points + joint-pain points`, clamped to `0–100`.

It has no approved source, no independent golden case and no clinical sign-off. Changing coefficients would create a second unsourced score, so **no replacement score is created**. The engine now performs no arithmetic beyond preserving the exact input. There is no `Inflammation Score`, `Risk Band`, `CRP optimal`, `High systemic risk` or inflammatory-burden classification.

## 6. Suppressed claims at E0

All fifteen claims are recorded in `TOOL_072_CLAIMS` and returned as `claims_suppressed: 15`.

| ID | Suppressed claim | Level | Status |
|---|---|---|---|
| C-072-01 | A 10-point baseline plus weighted entries measures systemic inflammation. | E0 | PENDING_SPECIALIST_APPROVAL |
| C-072-02 | Score bands ≤30 / 31–65 / >65 mean low / moderate / high burden. | E0 | PENDING_SPECIALIST_APPROVAL |
| C-072-03 | hs-CRP <1.0 mg/L is “optimal”. | E0 | PENDING_SPECIALIST_APPROVAL |
| C-072-04 | hs-CRP 1.0–3.0 mg/L adds 25 points and means moderate cardiovascular risk. | E0 | PENDING_SPECIALIST_APPROVAL |
| C-072-05 | hs-CRP >3.0 mg/L adds 45 points and means a high systemic inflammatory state. | E0 | PENDING_SPECIALIST_APPROVAL |
| C-072-06 | Waist ≥102 cm adds 25 points and is a significant visceral cytokine source. | E0 | PENDING_SPECIALIST_APPROVAL |
| C-072-07 | Waist 94–101.9 cm adds 15 points and indicates inflammatory visceral fat. | E0 | PENDING_SPECIALIST_APPROVAL |
| C-072-08 | Sleep <6 hours adds 15 points and measures inflammatory sleep debt. | E0 | PENDING_SPECIALIST_APPROVAL |
| C-072-09 | Smoking or heavy alcohol adds 20 points and fuels systemic cytokines. | E0 | PENDING_SPECIALIST_APPROVAL |
| C-072-10 | Chronic joint pain adds 10 points and measures inflammatory burden. | E0 | PENDING_SPECIALIST_APPROVAL |
| C-072-11 | The score guides anti-inflammatory treatment, supplement or lifestyle priorities. | E0 | PENDING_SPECIALIST_APPROVAL |
| C-072-12 | Warnings identify a high systemic inflammatory state or dangerous hs-CRP. | E0 | PENDING_SPECIALIST_APPROVAL |
| C-072-13 | An untested hs-CRP can be treated as a low or normal result. | E0 | PENDING_SPECIALIST_APPROVAL |
| C-072-14 | The score predicts cardiovascular or systemic inflammatory risk. | E0 | PENDING_SPECIALIST_APPROVAL |
| C-072-15 | Waist, sleep and joint pain are direct measurements of systemic inflammation. | E0 | PENDING_SPECIALIST_APPROVAL |

No E1 clinical source is asserted for any of these claims. The only E1 entry is the tool’s own record definition, which explicitly has no clinical authority.

## 7. R5 proposal crosswalk

| R5 proposal | Decision | Implementation |
|---|---|---|
| P1 formula evidence copilot | REJECTED for this release | No source pack; score suppressed. Do not generate a substitute score. |
| P2 boundary/unit coach | ACCEPTED as form guards only | Strict bounds and localized errors; not reference ranges. |
| P3 result narrative | ACCEPTED as exact echo + N/A | Every displayed value is an input or `NOT_AVAILABLE`. |
| P4 what-if | NOT_AVAILABLE | No scenario engine; changing an entry only updates the record. |
| P5 current-status panel | NOT_AVAILABLE | No status classification. |
| P6 measurement-aware layer | PARTIAL, metric-only | Units are explicit; imperial conversion is not applied and is disclosed. |
| P7 bilingual/RTL contract | IMPLEMENTED | EN/AR parity, RTL, localized errors and N/A labels. |
| P8 visual summary | NOT_AVAILABLE | No chart that could imply a model. |
| P9 grounded AI explanation | NOT_AVAILABLE | AI explainer suppressed for this health-data route. |
| P10 cross-tool handoff | MANUAL LINKS ONLY | Three manual-reentry links; no value transfer. |

## 8. R6.1 pipeline decision

The implemented path is exactly:

`Strict Input → Validated Input → Deterministic Engine → Full Result Validation → Descriptive Validation → Canonical ToolOutput`.

Failure returns `{ ok: false, error }`; a raw engine result is never returned as output. All unknown fields are rejected. `z.any()` is removed from the Tool 072 contract.

## 9. Open gates

- `D-CLIN`: no qualified clinical/model sign-off. Clinical outputs remain `NOT_AVAILABLE`.
- `D-C4`: no approved source pack.
- `D-C5`: no approved referral wording.
- `D-W18`: no history, persistence, trend or rating.
- E4: local browser evidence only; not production or release evidence.
- E5: no independent audit.
- Owner acceptance: PENDING.
- Release: NOT RELEASED.

No deployment, database, migration, RLS or Supabase action is authorized or performed by this R0.
