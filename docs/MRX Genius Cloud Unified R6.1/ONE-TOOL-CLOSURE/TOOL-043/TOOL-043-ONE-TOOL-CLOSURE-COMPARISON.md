# TOOL-043 — ONE-TOOL-CLOSURE COMPARISON REPORT
## Evidence-Based Audit vs. Governing ONE-TOOL-CLOSURE & Unified R6.1 Requirements

**Tool:** 043 — Prolactin Management Pro (`mrx.tool.043-prolactin-management`)  
**Route:** `/smarttools/hormonal-health/tool-043-prolactin-management` (legacy `/smarttools/tool-043-prolactin-management` 301-redirects via `app/smarttools/tool-043-prolactin-management/page.tsx`)  
**Branch / HEAD:** `feature/tool-043-p2-implementation` @ `9d19862f492bcdfa1038e48987eb1685433302cc`  
**Owner Status (Preserved):** `OWNER_ACCEPTED — CLOSED_WITH_LIMITATIONS` (frozen — not reopened)  
**Audit Date:** 2027-01-02

---

## 1. Executive Comparison Table

| Area | ONE-TOOL-CLOSURE / R6.1 Requirement | Actual Tool 043 State | Evidence (file / command) | Completion % | Remaining Gap |
|---|---|---|---|---:|---|
| 1. Governing docs & traceability | 123-row canonical ledger (`tool-039`/`040` baseline), 14 cols, accurate counts/HEAD, single state record | 104-row CSV shares only **56/123** canonical `req_id`s (**67 missing**, 48 ad-hoc); 49 rows have shifted `applicability` text; duplicate root CSV has 66 bad-col rows; stale HEADs and contradictory counts across docs | `audit_csv.js`, `ONE-TOOL-CLOSURE/TOOL-043/tool-043-requirements.csv`, `docs/.../tool-043-requirements.csv`, `TOOL-043-CLOSURE.md`, `ONE-TOOL-STATE.md` | 36.7% | Reconcile 67 missing canonical rows, fix 49 shifted rows, align both `ONE-TOOL-STATE.md`, fix `delivery.md` next-tool (`044`→`006`) |
| 2. Core architecture | Pure engine, Zod schemas, deterministic R6 pipeline, Dynamic Input Contract v2, proper layer separation & cross-tool contracts | Engine PURE; Zod schemas & R6 pipeline PASS (`confidence: null`); **Contract v2 missing** `label AR/EN, type, dependsOn, visibilityRule, helpText, example`; `cross-links` lack contract metadata; `labFreshness()` uses `Date.now()`; legacy adapter hardcodes `0.85/0.78` | `lib/tools/engines/tool-043-prolactin-management.ts`, `lib/tools/r6/tool-043-prolactin-management-contract.ts:57`, `lib/tools/adapters/tool-043-prolactin-management.ts:33` | 83.3% | Complete Contract v2 metadata, remove `Date.now()` from "pure" contract, deprecate/align legacy adapter |
| 3. Functional logic & calculations | 4 prolactin bands, cabergoline hints, 19-nor & symptom warnings, deterministic MVO, debouncing, lab freshness | Banding & titration work; **but** `'seek_physician'` action is never emitted; `galactorrhea` alone at `<=20` produces no warning; `TOOL_043_DEBOUNCE_MS=120` unused; `panelDate` has no UI input field | `lib/tools/engines/tool-043-prolactin-management.ts:16-69`, `components/tools/tool-043-prolactin-management.tsx` | 76.7% | Emit `seek_physician` where clinically specified (pending medical review), handle isolated red-flag symptom, add `panelDate` input & debounce |
| 4. UI, GENIUS-12, UX, a11y, i18n | 5 states, GENIUS-12 + CORE-5 compact toggle, horizontal inputs, responsive, a11y, full AR/EN + RTL/LTR | 4 states implemented (`DEGRADED` never reached); 12 boxes render & Box 7 is engine-driven; **Box 4 drops `symptoms`**; **Box 8 links are `<span>` not `<a>`**; toolbar/badges/Boxes 4–6,8–12/gauge/PDF hardcoded EN; gauge max `75` clamps high values | `components/tools/tool-043-prolactin-management.tsx`, `.genius.tsx:49,213-220`, `.visual.tsx:31`, `i18n/tool-043-prolactin-management.json` | 60.0% | Localize all UI/warning/box/PDF copy, render `symptoms` in Box 4 & PDF, make Box 8 clickable links, fix OCR modal a11y & gauge RTL/max |
| 5. AI capabilities & expanded results | 10-Capability Matrix, 7-part contract (`CAN/CANNOT/...`), no fake AI/confidence, Expansions B & C | Zero AI calls; honest deterministic-only stance; 2 clinical citations in Box 9; Q&A `NOT_APPLICABLE`; no 7-part contract rendered in UI; no Mr. X-Steroid book or feeling inputs (Expansion C) | `components/tools/tool-043-prolactin-management.genius.tsx`, `TOOL-043-CLOSURE.md` | 70.0% | Add 7-part capability disclosure & Expansion B/C assessment |
| 6. Clinical safety, privacy, W18 | Disclaimers, red flags, clinical source review, client-side OCR privacy, W18 zero-persistence, safe export | Disclaimers & client-side text OCR privacy PASS; **main component still imports `toolLogAdapter` (`clearDraft`, `commitDashboardSnapshot`) and exposes `"Save to Bio-Dashboard"`**; PDF `document.write()` uses unescaped strings; clinical thresholds require medical sign-off | `components/tools/tool-043-prolactin-management.tsx:20,169,198`, `.pdf.tsx:36-74` | 70.0% | Remove/clarify `toolLogAdapter` persistence path vs W18 claim, escape HTML in PDF writer, obtain medical review |
| 7. Automated tests & quality gates | Mandatory behavioral, RTL, a11y, responsive, state, safety, regression tests + tsc/eslint/build | `18/18` Tool 043 tests PASS (`3` engine + `5` pipeline + `10` component); `tsc --noEmit` exit `0`; `eslint` exit `0` (**8 Tool 043-specific warnings** misreported as pre-existing); missing tests for AR/RTL, a11y, 390px, `DEGRADED`, Box 7, compact toggle, CSV, OCR confirm, symptoms | Vitest runs + `tsc` + `eslint` on Tool 043 files (2027-01-02) | 70.0% | Add missing behavioral/RTL/a11y/Box 7 tests and fix 8 unused-var warnings (only if reopened by owner) |
| 8. Documentation & closure evidence | Consistent UTF-8 closure report, compliance report, delivery message, proposals doc, baseline separation | UTF-8 `delivery.md` PASS; 8 unrelated full-suite failures properly separated; stale HEADs, wrong counts (`22` vs `24` N/A, `77` vs `80` E>=E3), false `"not tool-specific"` lint note, missing `TOOL-043-DEVELOPMENT-PROPOSALS.md` | `TOOL-043-CLOSURE.md`, `TOOL-043-ONE-TOOL-CLOSURE-COMPLIANCE-REPORT.md`, `delivery.md` | 70.0% | Historical discrepancies documented in Gaps Register |
| 9. Preview verification & readiness | Live browser verification on authorized Preview + 390px AR RTL screenshot + console/network clean | **BLOCKED / NOT_VERIFIED** (Vercel SSO / `"Resource provisioning failed"`); no `evidence/` folder or screenshots exist; Git local == remote verified (`9d19862f`) | `git rev-parse`, directory check of `TOOL-043/` | 10.0% | Requires unblocked Preview URL + real browser verification |

**Overall Weighted Completion:** **`63.50 / 100.00 = 63.5%`**  
(Implementation Completion: **72.3%** | Evidence Verification: **47.1%**)

---

## 2. Classification Summary

1. **Fully implemented (PASS):** Pure engine (`manageProlactin`), Zod schemas, R6 deterministic pipeline (`confidence: null`, `dataQuality: 'not_assessed'`), canonical `ToolOutput` envelope, registry entry + 301 redirect + prev/next neighbors, prolactin 4-band classification, client-side text-paste OCR privacy (no uploads), medical disclaimers, UTF-8 Arabic encoding in `delivery.md`, 18/18 focused Vitest tests, `tsc --noEmit` (0 errors), Git remote sync, separation of 8 unrelated full-suite failures.
2. **Partially implemented (PARTIAL):** `tool-043-requirements.csv` (104 rows, 56/123 canonical IDs, 49 shifted `applicability` cells), Contract v2 metadata, cross-link contract metadata, `labFreshness` purity (`Date.now()`), cabergoline/action logic (`seek_physician` unused), isolated `galactorrhea` handling, 120ms debounce (declared, unused), `panelDate` UI input (missing), 5-state lifecycle (`DEGRADED` unused), GENIUS-12 Box 4 (`symptoms` omitted) & Box 8 (non-clickable `<span>`), visual gauge (`max = 75`, EN-only), AR/EN localization & RTL mirroring, PDF export (omits `symptoms`, unescaped HTML), OCR modal (no file/image upload, no a11y dialog attrs), test breadth (only 10 component tests, no AR/RTL/a11y/Box 7 tests), ESLint cleanliness (8 Tool 043 warnings), W18 boundary vs `toolLogAdapter` save path.
3. **Missing (FAIL / NOT_IMPLEMENTED):** `TOOL-043-DEVELOPMENT-PROPOSALS.md` (10 tool-specific proposals, `SPEC-R6.1-6.a`), 67 canonical `req_id`s from the 123-row framework baseline, real image/PDF file upload + validation (Expansion E), Expansion C (feeling inputs + Mr. X-Steroid book context), `evidence/` directory with screenshots/logs.
4. **Unverified (NOT_VERIFIED):** Live Preview deployment & browser smoke test (`LAYER-CLOSURE-01`), real 390px Arabic RTL screenshot, browser console/hydration/network check, clinical threshold medical sign-off.
5. **Not Applicable (NOT_APPLICABLE — justified):**
   - `SPEC-R6.1-2.j` (event bus `mrx_tool_result_updated`): no cross-tool payload transfer in current tool slice.
   - `SPEC-R6.1-3.e` (`GeniusSlider`): decimal prolactin (`step 0.1`) and 125 mcg cabergoline are precision fields.
   - `SPEC-R6.1-4.a..e` (LLM provider, RAG, policy engine, AI evals, AI cost accounting): deterministic engine only, zero LLM calls.
   - `SPEC-R6.1-5.a..f` (platform tenant isolation, IAM, async queues, server observability, backup/DR, flags): no server-side execution/DB changes in this tool slice.
   - `SPEC-R6.1-6.b..c` (Google translation billing/acceptance): static authored copy, no translation API.
   - `ACC-R6.1-2.g0..g6` (program-level gates): outside single-tool scope.
   - `LAYER-CAPABILITY-09` (AI Q&A): no AI Q&A feature activated.
   - Box 11 (History): marked `NOT_APPLICABLE` in UI (`source: 'not_applicable'`).
6. **Previously reported requirements NOT actually demonstrated:**
   - `delivery.md` claims `100% — 18/18 اختبارات PASS، 0 مفتوح، 0 فاشل، 5 NOT_APPLICABLE مبرهنة` and `✓ 390px عربي RTL ✓ — تم التحقق من التخطيط والوصولية.` — **No browser/390px evidence exists, and Preview is explicitly NOT VERIFIED.**
   - `TOOL-043-CLOSURE.md` claims `npm run lint # 0 errors, 8 warnings (pre-existing, not tool-specific)` — **All 8 ESLint warnings are inside Tool 043's own files.**
   - `tool-043-requirements.csv` claims Box 8 links are `"rendered in box 8 as clickable tags"` — **They are `<span>` tags, not `<a>` links.**
   - `tool-043-requirements.csv` claims `"no save/load/delete paths"` — **`tool-043-prolactin-management.tsx` imports `clearDraft` and `commitDashboardSnapshot` from `toolLogAdapter` and renders `"Save to Bio-Dashboard"`.**
   - `tool-043-requirements.csv` claims `TOOL-043-contract.ts` has `"zero system clock dependencies"` — **Line 57 calls `Date.now()`.**
   - `TOOL-043-CLOSURE.md` claims `Requirements CSV complete (123 rows)` — **It has 104 rows.**
   - `delivery.md` lists next tool as **`044 — DHT Side Effect Predictor`** — **Official `ONE-TOOL-STATE.md` lists `006` (awaiting explicit owner authorization).**
7. **Clinical claims requiring medical validation (NOT certified here):**
   - Prolactin banding thresholds (`<15` clinical strict normal vs `<=20` athlete tolerance, `20–25` borderline, `25–50` high, `>50` very-high, `>100` extreme imaging alert).
   - Cabergoline titration hints (`250 mcg/wk` high, `375 mcg/wk` very-high, pause when `<8 ng/mL`).
   - Absence of standalone warning for isolated `galactorrhea` at `<=20 ng/mL`.
   - Referral copy and pituitary MRI threshold (`>50 ng/mL`).

---

## 3. Preserved Final Gate Status

Per the formal Owner Decision of `2027-01-01`:

| Gate | Status |
|---|---|
| IMPLEMENTED | **ACCEPTED** (existing owner decision; technical audit notes 72.3% weighted implementation) |
| TESTED | **ACCEPTED_WITH_DOCUMENTED_LIMITATION** (18/18 focused PASS; missing broader R6.1 behavioral tests; 8 unrelated repo failures separate) |
| TECHNICALLY COMPLETE | **ACCEPTED_WITH_DOCUMENTED_LIMITATION** (63.5% weighted overall; documented code/doc/CSV gaps remain) |
| PREVIEW VERIFIED | **NOT VERIFIED** (Vercel SSO / infrastructure block; no browser evidence) |
| OWNER ACCEPTED | **ACCEPTED** — `OWNER_ACCEPTED — CLOSED_WITH_LIMITATIONS` (2027-01-01, preserved) |
| RELEASED | **NOT RELEASED** |
