# Tool 061 — R0 Forensic Baseline (Read-only)

- **Tool:** mrx.tool.061-hair-loss-tracker
- **Name:** Hair Loss Tracker / متتبع تساقط الشعر
- **Date:** 2026-11-29 (UTC+02:00)
- **Mode:** READ-ONLY FORENSIC DISCOVERY
- **Repository:** E:\MrXSteroid-main
- **Branch:** main
- **HEAD at R0:** 755e61ce725fb7b68437f32817ff3b35d89b7a5f
- **HEAD subject:** feat: enforce approved VAT policy (14% inclusive, Egypt-only, shipping included)
- **HEAD author/date:** George Mourice · 2026-11-29T08:36:04+02:00
- **Prior cycle HEAD (Tool060 closure):** f6bc970fc1084e276ba29d703c4af9aca08b3a53
- **R0 source changes:** **NONE**

## 1. Identity (source-observed)

| Item | Value |
|---|---|
| toolId | mrx.tool.061-hair-loss-tracker |
| slug | tool-061-hair-loss-tracker |
| category | medical-monitoring |
| version | 1.0.0 |
| access tier | free |
| order | 770 |
| registry status | layered |
| catalog status | implemented |
| canonical EN | /smarttools/medical-monitoring/tool-061-hair-loss-tracker |
| canonical AR | /ar/smarttools/medical-monitoring/tool-061-hair-loss-tracker |
| component | components/tools/tool-061-hair-loss-tracker.tsx |
| engine | lib/tools/engines/tool-061-hair-loss-tracker.ts |
| schema | lib/tools/schemas/tool-061-hair-loss-tracker.ts |
| adapter | lib/tools/adapters/tool-061-hair-loss-tracker.ts |
| i18n | i18n/tool-061-hair-loss-tracker.json |
| pipeline | **NOT FOUND** |
| contract | **NOT FOUND** |
| GENIUS component | **NOT FOUND** |
| dedicated component tests | **NOT FOUND** (only shared header/batch/engine tests) |
| catalog description | "DHT-linked hair-loss trend tracking" |
| R6 manifest exemption | **NOT PRESENT** |

The registry row and catalog row agree on identity, route and title. The catalog
description is not a validated capability statement.

## 2. Governing sources read before any decision

1. docs/MRX Genius Cloud Unified R6.1/PROMPT.md (governing prompt; searched for 061 scope).
2. docs/MRX Genius Cloud Unified R6.1/SPEC.md.
3. docs/MRX Genius Cloud Unified R6.1/ACCEPTANCE_CRITERIA.md.
4. docs/MRX Genius Cloud Unified R6.1/R6.1-CLOSURE-LAYER.md.
5. docs/MRX Genius Cloud Unified R6.1/R6.1-ACTIVATION-DECISION.md.
6. docs/MRX Genius Cloud Unified R6.1/R6.1-ACTIVATION-MANIFEST.md.
7. docs/MRX Genius Cloud Unified R6.1/CHRONOLOGICAL-TASK-PIPELINE.md.
8. docs/MrXSteroid_Genius_Intelligence_V4.0/R5_255_TOOL_DOSSIERS/R5_255_TOOL_DOSSIERS_MEDICAL_MONITORING.md section 061.
9. docs/MRX Genius Cloud Unified R6.1/smarttools-comprehensive-audit-2026-11-20/individual-tools/TOOL-061-R6.1-FORENSIC-AUDIT.md.
10. Prior closure decisions for Tools 056–060 (preserved).

**Finding:** the governing documents do not contain a Tool 061-specific formula,
clinical threshold or approved image-analysis requirement. The R5 dossier records
the tool as **PARTIAL** and marks its formula **NOT RUN**. The catalog's
"DHT-linked" description has no corresponding DHT input in the implementation.

## 3. Working tree at R0

| Measure | Value |
|---|---:|
| Total dirty entries | **485** |
| Unstaged changes | **138** |
| Untracked files | **2381** |
| Staged changes | **0** |
| Tool061 files dirty | **0** |
| Tool061 files untracked | **0** |

**External change since Tool060 closure:** HEAD moved from f6bc970f to 755e61ce
via an owner commit about VAT policy. Tool060's implementation files are still
dirty/untracked as recorded in its own cycle. This is external history; it was
not reverted, cleaned or rewritten.

The large untracked count is dominated by prior evidence packages, including
Tool060's evidence directory. It is not attributed to Tool061.

## 4. Tool061 scope files and SHA-256

| # | File | Lines | SHA-256 | Git status |
|---:|---|---:|---|---|
| 1 | components/tools/tool-061-hair-loss-tracker.tsx | 124 | A8FF1281BC85ABD732214E94723AFD6F78A53E44AEF8FB3B9A7243B8A946B34E | clean |
| 2 | lib/tools/engines/tool-061-hair-loss-tracker.ts | 42 | 24AAAF9900829678024DA97D9962DB9097BF371F1205FFACD21C736CF1AAB4AD | clean |
| 3 | lib/tools/engines/tool-061-hair-loss-tracker.test.ts | 29 | F9057DA47A7C2A2E9955909B9F74D4D2E8A07A02A2BC9A97FFA879601D56BAE1 | clean |
| 4 | lib/tools/schemas/tool-061-hair-loss-tracker.ts | 40 | 058596E2F15F103DB786ADD1FC74F51EF25694B913CF26FB35598F5E43432130 | clean |
| 5 | lib/tools/adapters/tool-061-hair-loss-tracker.ts | 93 | 0AA94E299FF73DD407F376DEF464C1A6B9440A43359BD8ECF7A2A3E09830D344 | clean |
| 6 | i18n/tool-061-hair-loss-tracker.json | 26 | 21DE6B4DDA260BF2CE4B0C7F4DCAB2943FBCBDFB5F8C92C3003BB38187EBB5C2 | clean |
| 7 | lib/tools/adapters/tool-061-065-batch.test.ts | 64 | F89432BEB8015899863E3180D8BF4F24C24533BE5AF8074A8A35C1C30D399D51 | clean |
| 8 | components/tools/tool-061-080-header-preferences.test.tsx | 60 | 3BA3F706D0B419A0505AD46ED8A18B16687FDAC8FF934C3E6B0D83794F0C09F9 | clean |

The component hash matches the 2026-11-20 forensic audit
(A8FF1281...B34E). Its last changes were data-r6-slider attributes (5a87f3e5)
and header-preference wiring (108d3063); the unsafe engine was last changed in
the original batch commit 204c1eb7 (2026-10-11).

Shared files consumed but **not owned** by 061:

| File | SHA-256 at R0 |
|---|---|
| lib/tools/registry.ts | 39891CB920E35838C93F899E6EB6EA5461AC4B1567AB55814957178F74B2F638 |
| lib/tools/smartToolsCatalog7.ts | D81505A79B1C68CEB214E6D381481F3692F33D37F875605E9FAE917FF416F0C1 |
| lib/tools/r6/manifest.ts | 66F3943374153667F9518C6930533CD3797FB6E7A5512B80C3A2694A6A3BF530 |
| components/tools/tool-061-080-header-preferences.test.tsx | 3BA3F706D0B419A0505AD46ED8A18B16687FDAC8FF934C3E6B0D83794F0C09F9 |
| lib/tools/categories.ts | medical-monitoring mapping at line 144 |

## 5. Current implementation inventory

| Feature | State | Detail |
|---|---|---|
| Route | SOURCE + registry | Dynamic route + catalog; E4 not verified |
| UI | PRESENT, unsafe | Prefilled 3 / 12 / 40,50,60; auto-draft; dashboard save; raw AI context |
| Engine | PRESENT, unsafe | Mean + invented bands + referral/drug warnings |
| Schema | PRESENT, weak | z.any() for findings/provenance/seo; no strict |
| Adapter | PRESENT, unsafe | Confidence 0.8/0.7, reference range 0–100, band findings |
| Pipeline | MISSING | No strict input–engine–result–envelope gate |
| Contract | MISSING | No evaluator, claim register, CSV contract |
| GENIUS-12 / CORE-5 | MISSING | Generic shell only |
| i18n | PRESENT, minimal | 10 keys per locale; no state/error/NA/limitations |
| Tests | PRESENT, affirm unsafe behavior | 3 engine cases + shared batch + header preference |
| Photos | **NOT IN REQUIREMENTS OR CODE** | Do not add |
| Persistence | **PRESENT BUT UNAUTHORIZED** | Auto-draft/dashboard save; W18 not approved |

### 5.1 Unsafe / unsupported behavior observed

1. **Invented trend bands:** <50 stable, <=100 monitor, >100 accelerated; no
   source, population, assay or date.
2. **Invented stage bands:** Norwood 1–2 minimal, 3–4 moderate, 5–7 advanced;
   this is clinical classification, not tracking.
3. **Referral warnings:** "accelerated shedding see dermatologist" and
   "advanced stage dermatology referral" are generated from unsourced thresholds.
4. **Drug-context warning:** on_5ari produces "5-ARI shedding can be transient";
   no drug advice is requested or sourced.
5. **Fake provenance:** confidence 0.8 for manual and 0.7 otherwise, despite no
   calibration; reference range 0–100 with a fabricated source.
6. **Fake AI context timestamp:** 1970-01-01T00:00:00.000Z.
7. **Unauthorized persistence:** loadDraft, saveDraft, commitDashboardSnapshot.
8. **Raw AI context:** result JSON exposed under "AI context" without consent.
9. **Weak schema:** z.any() bypasses the canonical contract; no strict parsing.
10. **Defaults simulate history:** 3 weekly values are pre-filled, implying prior
    observations that the user did not enter.
11. **Unused input:** weeks_since_start never affects the engine.
12. **No connection to DHT:** the catalog says "DHT-linked", but no DHT input or
    source exists.

## 6. Baseline tests (executed, no source edit)

Command:

    npx vitest run       lib/tools/engines/tool-061-hair-loss-tracker.test.ts       lib/tools/adapters/tool-061-065-batch.test.ts       components/tools/tool-061-080-header-preferences.test.tsx       --reporter=verbose

Result: **3 files / 26 tests passed, exit 0, 4.92 s**.

These tests pass because they assert the current unsafe behavior (bands, referral
warnings, confidence-bearing adapter). A green baseline is **not** a safety
endorsement.

## 7. Dependencies

- Registry identity and neighbor links.
- Catalog entry and dynamic route.
- Shared header preferences (useToolDisplayPreferences).
- Canonical ToolOutput contracts and buildToolOutput.
- Shared tool-log adapter (currently used; must be removed from 061).
- i18n helper.
- Generic R6 shell (currently wraps 061 because it is not exempt).
- No photo component, upload endpoint, image library, database or AI client.

## 8. Protected files (must not be modified by this cycle)

- All Tool 056–060 evidence directories, reports, ledgers and SHAs.
- Tool 056–060 source behavior, except a clearly justified shared change with a
  Change Impact Matrix.
- Existing VAT/billing commit 755e61ce and its files.
- Unrelated dirty/untracked work.
- Registry identity fields for 061 (toolId, slug, version, category, order, tier,
  route).
- Historical audit TOOL-061-R6.1-FORENSIC-AUDIT.md.

## 9. R0 findings and scope conclusion

Tool 061 exists only as a **legacy partial implementation**. It is not a safe
tracker: it classifies users into clinical/drug bands and persists data without
W18 approval. The original requirements confirm **descriptive tracking**, not a
diagnosis or prediction engine.

The safe R6.1 scope must therefore be limited to:

- user-entered weekly shed counts (a reported count, not a clinical measurement);
- a self-reported Norwood stage record, displayed without interpretation;
- deterministic descriptive arithmetic: count, average, min, max, first-to-last
  reported change and reported direction;
- explicit limitations and NOT_AVAILABLE for diagnosis, cause, prediction,
  clinical staging, photo analysis, treatment efficacy, and persistent history;
- no storage, no AI transfer, no drug/dose/protocol advice.

No approved model exists to convert shed counts or a Norwood number into
diagnosis, prognosis or treatment response.

**R0 verdict: PARTIAL — UNSAFE LEGACY PRESENT; NO PIPELINE/GENIUS; SAFE REBUILD REQUIRED.**
