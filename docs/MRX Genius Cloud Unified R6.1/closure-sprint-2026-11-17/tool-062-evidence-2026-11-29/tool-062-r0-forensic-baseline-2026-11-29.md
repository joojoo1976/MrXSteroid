# Tool 062 — R0 Forensic Baseline (read-only)

- **Captured:** 2026-11-29 (local, UTC+02:00)
- **Mode:** READ-ONLY discovery. No source file, contract, route, registry, schema, i18n file or prior evidence file was modified before this baseline was written.
- **Repository:** `E:\MrXSteroid-main`
- **Branch:** `main`
- **HEAD:** `755e61ce725fb7b68437f32817ff3b35d89b7a5f`
- **Last commit:** `755e61ce` — `feat: enforce approved VAT policy (14% inclusive, Egypt-only, shipping included)` — 2026-11-29 08:36:04 +02:00
- **Prior audit HEAD (reference only):** `37f047a4105d078b22edea2c857bf35aefdbdc7f` (2026-11-20 audit). It is not treated as current HEAD.

## 1. Working tree

| Item | Observed |
|---|---|
| Staged changes | 0 |
| Unstaged tracked modifications | 149 files (git diff --stat) |
| Untracked files | 2426 |
| Total dirty entries | 2575 |
| Tool062 primary files dirty | **No** — all five tracked files are clean against HEAD |
| External modifications | None found outside the working tree; no submodule change was used as evidence |

The dirty state predates this cycle and contains the 056–061 evidence packages and other unrelated work. No commit, push, merge, rebase, reset, clean or checkout was performed.

## 2. Canonical identity

| Field | Observed |
|---|---|
| Tool ID | `mrx.tool.062-prostate-health-manager` |
| Name EN | Prostate Health Manager |
| Name AR | مدير صحة البروستاتا |
| Slug | `tool-062-prostate-health-manager` |
| Category | `medical-monitoring` |
| Registry | `lib/tools/registry.ts:103` — version `1.0.0`, order `780`, `free`, `layered` |
| Catalog | `lib/tools/smartToolsCatalog7.ts:21` — status `implemented` |
| Canonical EN | `/smarttools/medical-monitoring/tool-062-prostate-health-manager` |
| Canonical AR | `/ar/smarttools/medical-monitoring/tool-062-prostate-health-manager` (middleware rewrite) |
| Legacy EN | `/smarttools/tool-062-prostate-health-manager` — permanent redirect to canonical |
| R6 manifest | Entry exists; `hasOwnBoxes = false`; not in `R6_EXEMPT_SLUGS` |

## 3. Source inventory and SHA-256 at HEAD

| Path | SHA-256 | Status |
|---|---|---|
| `components/tools/tool-062-prostate-health-manager.tsx` | `466DDA7298B7F8D88DA06DE7A46E7D333FC4F53D2EDB9124802C7644D725772A` | Tracked, clean |
| `lib/tools/engines/tool-062-prostate-health-manager.ts` | `37B9508C1F1883CC323200AF361B88CF9727A35CC032F94E06174E541A45690C` | Tracked, clean |
| `lib/tools/engines/tool-062-prostate-health-manager.test.ts` | `A85D2E6E6FAB69CD6B8A9107BD9DCEA489ACBECFFD3A05FD19EF7B0895401F47` | Tracked, clean |
| `lib/tools/schemas/tool-062-prostate-health-manager.ts` | `1048ADC46AA8499EA8FD7DDFBB55FA494179134DAD4E0AEE34DCC907B7BB883F` | Tracked, clean |
| `lib/tools/adapters/tool-062-prostate-health-manager.ts` | `87D94E33FCF4A0DEE4C817961F7BCE18970AAAEB5BD8CC1AA0AF669DEF9DC2A1` | Tracked, clean |
| `i18n/tool-062-prostate-health-manager.json` | `25127736510AC2993EF7B204A995210E13EB87876F6C7A14C73221110751FD01` | Tracked, clean |
| `lib/tools/registry.ts` | `39891CB920E35838C93F899E6EB6EA5461AC4B1567AB55814957178F74B2F638` | Tracked, shared |
| `lib/tools/smartToolsCatalog7.ts` | `C64784AFDD7CF2FD1DA63526D44904F34DC31BDFCACCD8D51DFF4F1D0E2B4985` | Tracked, shared |
| `lib/tools/categories.ts` | `E2CC7F4086904107FE35731706B9711FC4F4E1DC63B84C7292BCE87233F0C705` | Tracked, shared |
| `lib/tools/r6/manifest.ts` | `5827FA6D1F45E733E361F15FB8FC22B113B28C8BD82B23BCA13FBAC59E274F2D` | Tracked, shared |
| `app/smarttools/[category]/[tool]/page.tsx` | `351E7CBEA48F863AFB0305CFFB3E950E814F91C00319B4CEBDA982AF8026F4C3` | Tracked, shared |
| `app/smarttools/tool-062-prostate-health-manager/page.tsx` | `7C4876C62A048A1DA29416F003FC9933ED30B9738E1798C34221BC3146033CF2` | Tracked, redirect |

The component SHA matches the 2026-11-20 audit primary SHA `466DDA...772A`. That audit's route, engine and schema findings remain structurally consistent with the current tree, but its HEAD and test counts are historical and were re-checked below.

## 4. Current implementation observed (before changes)

| Layer | Current state | Defect / gap |
|---|---|---|
| Component | 125 lines; defaults `age=55`, `psa_ng_ml=3.0`; auto-draft; Bio-Dashboard save; fake `1970-01-01` timestamps; AI context object; age ceiling and band shown | Violates empty-first, no-fake-time, no-storage and no-unapproved-clinical-model requirements |
| Engine | 48 lines; age ceilings `2.0/2.5/3.5/4.5/6.5`; annual rise warning at `0.75`; three bands | Values are legacy implementation, not an approved clinical model |
| Schema | `z.object` without `.strict()`; output uses `z.any()` for key findings, provenance and SEO links; result depends on unapproved bands | Not a strict contract |
| Adapter | 95 lines; confidence `0.85` (manual) / `0.75`; reference range `0–2.5`; age-ceiling findings; `buildToolOutput` | Fake confidence, fabricated reference range, unapproved clinical claims |
| Pipeline | **Missing** | No guarded `Input → Engine → Result → Descriptive → Envelope` path |
| i18n | 24 lines / 9 keys per locale; age ceiling, band, delta and warnings | Insufficient for the safe scope and states |
| GENIUS-12 / CORE-5 | **Missing** | No `data-r6-box`, no CORE marks, no compact/full parity |
| Tests | One engine file (3 tests) plus shared adapter/header tests | Golden tests encode the unapproved ceiling/band model; no schema/pipeline/UI/runtime-negative tests |

## 5. Routes and shared loading

- The dynamic route resolves the component through `lib/tools/loaders`; the legacy flat route permanently redirects to the hierarchical canonical route.
- Because `hasOwnBoxes=false`, the route currently wraps Tool062 in the shared `R6ToolShell`. The shell would add generic boxes on top of any tool-owned GENIUS surface unless the slug is added to `R6_EXEMPT_SLUGS`.
- `SmartToolsAIExperience` currently has no Tool062 exclusion. Its global explainer can issue `/api/smarttools/ai/explain`; this must be prevented for a medical PSA page irrespective of whether a value is typed.

## 6. Current tests executed (pre-change baseline)

Command:

```text
npx vitest run lib/tools/engines/tool-062-prostate-health-manager.test.ts lib/tools/adapters/tool-061-065-batch.test.ts components/tools/tool-061-080-header-preferences.test.tsx
```

Result: **3 files passed, 26 tests passed, exit 0**, 2026-11-29 17:11:43. These tests prove the old band/ceiling behavior; they do not prove that behavior is clinically approved.

## 7. Previous audit and history

- Only one Tool062-specific prior report exists: `docs/MRX Genius Cloud Unified R6.1/smarttools-comprehensive-audit-2026-11-20/individual-tools/TOOL-062-R6.1-FORENSIC-AUDIT.md`.
- No Tool062 R5 execution plan, R5 comprehensive audit, or Tool062 R5 dossier was found in the repository.
- No approved PSA clinical source pack, referral wording, clinical sign-off, W18 approval, or owner acceptance was found.
- The 2026-11-20 audit classified Tool062 as **PARTIAL**, with pipeline, GENIUS-12, five states and requirement-level E3 all unproven.
- The audit's reported full-suite result (594 files / 5602 tests; 67 failing tests / 30 files at `37f047a4`) is preserved as historical context, not reused as current evidence.

## 8. Gates carried into R5

| Gate | State | Consequence |
|---|---|---|
| D-C4 approved clinical sources | `PENDING_OWNER` | No clinical threshold, band, risk or reference range may ship |
| D-C5 referral wording | `PENDING_OWNER` | No referral instruction may be generated |
| D-CLIN model validation | `PENDING_OWNER` | `clinical_assessment = NOT_AVAILABLE` |
| D-W18 history/persistence | `PENDING_OWNER` | No draft, DB, cloud, history or rating |
| E4 published runtime | `NOT_RUN` | Local browser evidence can only be E3-local |
| Owner acceptance | `PENDING_OWNER` | No release claim |

## 9. R0 conclusion

Tool062 is a source-present, tracked, legacy medical calculator whose central clinical model is unapproved. The R6.1 cycle must replace the age-ceiling/band/confidence/reference-range behavior with a guarded descriptive arithmetic surface, keep every clinical claim at `NOT_AVAILABLE`, and preserve the legacy behavior only in a documented retirement record and negative tests. No implementation change was made during this discovery.
