# Tool 061 — Governing-requirement crosswalk

- **Tool:** `mrx.tool.061-hair-loss-tracker`
- **Date:** 2026-11-29
- **Scope:** descriptive weekly shed-count arithmetic plus an optional self-reported stage record.
- **Decision:** the legacy DHT-linked/banding/draft/AI surface is retired, not relabelled.

## Governing sources consulted

1. `PROMPT.md` — R6.1 execution and evidence rules.
2. `SPEC.md` — canonical input/engine/result/envelope path.
3. `ACCEPTANCE_CRITERIA.md` — identity, safety, i18n, evidence and closure gates.
4. `R6.1-CLOSURE-LAYER.md` — evidence levels and closure artifacts.
5. `R6.1-ACTIVATION-DECISION.md` and `R6.1-ACTIVATION-MANIFEST.md`.
6. `CHRONOLOGICAL-TASK-PIPELINE.md` — position after Tool 060.
7. R5 dossier and `TOOL-061-R6.1-FORENSIC-AUDIT.md` — historical PARTIAL, formula NOT RUN.
8. Prior decisions for Tools 056–060, preserved without re-execution.

## Crosswalk

| Governing requirement | Atomic rows | Implementation and evidence | Status |
|---|---|---|---|
| Registry identity and hierarchical route are preserved | A-01, A-02, A-03, A-04 | `registry.ts:102`; `smartToolsCatalog7.ts:20`; `categories.ts:144`; manifest entry; route probe EN/AR 200 and legacy 308 | PASS |
| Input is limited to 3–12 integer weekly counts and an optional stage record | B-01..B-09 | strict Zod schema; parser rejects malformed/extra/retired tokens; `TOOL_061_FIELD_CONTRACT` has exactly two fields | PASS |
| Arithmetic is deterministic and descriptive only | C-01..C-10 | count, mean (1 dp), min, max, last−first and sign direction; `descriptive-shed-arithmetic-v1`; no bands | PASS |
| Result and envelope are strict and carry explicit N/A reasons | D-01..D-08 | strict result schema; pipeline re-parses engine and descriptive results; `isToolOutput`; CSV uses canonical time | PASS |
| Safety suppresses diagnosis, cause, prognosis, stage interpretation, DHT, photos, drugs and treatment claims | E-01..E-06 | 10 E0 claims; capability `cannot`; limitations in EN/AR; source and runtime-negative tests | PASS |
| UI states are EMPTY/PARTIAL/INVALID/FULL/DEGRADED and never fabricate a value | F-01..F-09 | dedicated component, contract evaluator, degraded test, local-only feedback, history N/A | PASS |
| GENIUS-12 and CORE-5 are complete and requirement-specific | G-01..G-06 | twelve boxes; CORE marks 2/3/7/9/12 only; local CSV; manual cross-tool links; no duplicate shell boxes | PASS |
| EN/AR dictionaries are complete and Arabic is RTL | H-01..H-05 | 137 keys per locale; parity test; Arabic browser run; counts have no convertible unit | PASS |
| No health-value persistence, image, AI transfer or cloud sync | I-01..I-05 | blank start; no draft/save/dashboard/AI context; reload clears; browser storage leak check; W18 N/A | PASS with I-02 gap |
| Tests, types, lint and production build pass | J-01..J-10 | 77 focused tests; `tsc` exit 0; scoped ESLint exit 0; final build; historical manifests checked | PASS |
| Browser evidence is from the canonical EN/AR routes | K-01..K-05 | local headless Chrome E3 at 1280/393; screenshots, JSON, route probe and SHA manifest | PASS_WITH_GAP for K-01/K-02; PASS for the rest |

## Non-negotiable exclusions

- The old `on_5ari` and `weeks_since_start` fields are rejected by the input schema and absent from the UI.
- No stable/monitor/accelerated band, no Norwood severity conversion, no referral rule and no 0–100 reference range.
- No photo, camera, upload, image analysis, AI context, provider call or confidence score.
- No diagnosis, cause, prognosis, future-loss prediction, density claim or treatment-success claim.
- No writer: no draft, dashboard snapshot, account storage, cloud sync or history.
- The stage value is displayed only as `stage_record_prefix + n`; it is never interpreted.

## Result

The applicable requirements are traced to code, tests, logs and browser evidence. The fixed ledger is **73 PASS / 3 PASS_WITH_GAP / 2 N/A**, numerator **73/76 = 96.05%**, cycle **NOT RELEASED**. The gaps and owner gates are listed in the ledger and closure.
