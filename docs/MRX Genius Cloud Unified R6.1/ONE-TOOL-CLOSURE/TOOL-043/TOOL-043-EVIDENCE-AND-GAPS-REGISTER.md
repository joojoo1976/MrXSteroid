# TOOL-043 — EVIDENCE AND GAPS REGISTER
## Reproducible Verification Log, Discrepancies, and Remaining Limitations

**Tool:** 043 — Prolactin Management Pro  
**Branch / HEAD:** `feature/tool-043-p2-implementation` @ `9d19862f492bcdfa1038e48987eb1685433302cc`  
**Review Date:** 2027-01-02  
**Owner Status (Preserved):** `OWNER_ACCEPTED — CLOSED_WITH_LIMITATIONS` (frozen)

---

## 1. Fresh Verification Commands Executed (2027-01-02)

| Check | Exact Command | Result | Exit Code | Notes |
|---|---|---|---:|---|
| Git state | `git status --short --branch; git rev-parse HEAD; git rev-parse origin/feature/tool-043-p2-implementation` | Local == Remote at `9d19862f492bcdfa1038e48987eb1685433302cc` | 0 | 4 unrelated untracked items untouched |
| Engine tests | `npx vitest run lib/tools/engines/tool-043-prolactin-management.test.ts` (combined run) | **3/3 PASS** (6ms) | 0 | Pure deterministic engine verified |
| Pipeline tests | `npx vitest run lib/tools/r6/tool-043-prolactin-management-pipeline.test.ts` (combined run) | **5/5 PASS** (28ms) | 0 | Zod boundary & ToolOutput envelope verified |
| Component tests (combined) | `npx vitest run ...` (3 files simultaneously with tsc/eslint) | Worker timeout on `.test.tsx` forks pool | 1 | Resource contention under parallel CPU load |
| Component tests (standalone) | `npx vitest run components/tools/tool-043-prolactin-management.test.tsx` | **10/10 PASS** (1,379ms) | 0 | All 10 committed component tests pass cleanly |
| TypeScript | `npx tsc --noEmit` | **0 errors** (2m53s) | 0 | Full repo type-check clean |
| ESLint (Tool 043 files) | `npx eslint <10 Tool 043 source files>` | **0 errors, 8 warnings** (1m00s) | 0 | **All 8 warnings are inside Tool 043 files** |
| CSV structural audit | `node scratch/audit_csv.js` | `TOOL-043/` CSV: 104 rows, 0 bad-col; root CSV: 104 rows, **66 bad-col**; `039`/`040`: 123 rows, 0 bad-col | 0 | Exposed 67 missing canonical `req_id`s and 49 shifted cells |

---

## 2. Exact ESLint Warnings in Tool 043 Files (Previously Misreported)

Prior `TOOL-043-CLOSURE.md` claimed: *"8 warnings (pre-existing, not tool-specific)"*. Actual ESLint output on Tool 043 files shows **all 8 warnings are Tool 043-specific**:

1. `components/tools/tool-043-prolactin-management.genius.tsx:49:3` — `'symptoms' is defined but never used`
2. `components/tools/tool-043-prolactin-management.pdf.tsx:24:3` — `'symptoms' is defined but never used`
3. `components/tools/tool-043-prolactin-management.tsx:15:28` — `'useId' is defined but never used`
4. `components/tools/tool-043-prolactin-management.tsx:20:10` — `'AUTO_DRAFT_DEBOUNCE_MS' is defined but never used`
5. `components/tools/tool-043-prolactin-management.tsx:20:71` — `'loadDraft' is defined but never used`
6. `components/tools/tool-043-prolactin-management.tsx:20:82` — `'saveDraft' is defined but never used`
7. `components/tools/tool-043-prolactin-management.tsx:99:9` — `'prevDraftKey' is assigned a value but never used`
8. `components/tools/tool-043-prolactin-management.visual.tsx:22:9` — `'limits' is assigned a value but never used`

---

## 3. Documentation Claims vs. Actual Implementation Evidence

| # | Document Claim | Actual Evidence Found | Severity |
|---|---|---|---|
| D1 | `delivery.md`: `100% — 18/18 اختبارات PASS، 0 مفتوح، 0 فاشل، 5 NOT_APPLICABLE مبرهنة` | Weighted score is **63.5%**; CSV has 24 `N/A`, 1 `PARTIAL`, 1 `BLOCKED`; 67 canonical rows missing | HIGH |
| D2 | `delivery.md`: `✓ 390px عربي RTL ✓ — تم التحقق من التخطيط والوصولية.` | No `evidence/` directory, no screenshots, and Preview is explicitly `NOT VERIFIED` | HIGH |
| D3 | `delivery.md`: Next tool is `044 — DHT Side Effect Predictor` | `ONE-TOOL-CLOSURE/ONE-TOOL-STATE.md` states next eligible tool is **`006`** (awaiting explicit owner authorization) | MEDIUM |
| D4 | `TOOL-043-CLOSURE.md`: `HEAD: 09bc659c...`, `Requirements CSV complete (123 rows)`, `E>=E3: 77`, `NOT_APPLICABLE (5 rows)` | Actual HEAD is `9d19862f...`; CSV has **104 rows**, **80** `E>=E3` (77 E3 + 3 E4), **24** `B=NOT_APPLICABLE` | MEDIUM |
| D5 | `TOOL-043-ONE-TOOL-CLOSURE-COMPLIANCE-REPORT.md`: `Final HEAD: 00fa482a...` (top) & `09bc659c...` (Sec 9), `NOT_APPLICABLE rows: 22` | Actual HEAD is `9d19862f...`; actual `B=NOT_APPLICABLE` count is **24** (`22+78+1+1=102 ≠ 104`) | MEDIUM |
| D6 | `tool-043-requirements.csv`: `no save/load/delete paths`, `zero-persistence mode` | `components/tools/tool-043-prolactin-management.tsx:20,169,198,215` imports `clearDraft` & `commitDashboardSnapshot` from `toolLogAdapter` and renders `"Save to Bio-Dashboard"` | HIGH |
| D7 | `tool-043-requirements.csv`: Box 8 links `"rendered in box 8 as clickable tags"` | `components/tools/tool-043-prolactin-management.genius.tsx:215-218` renders non-clickable `<span>` elements | LOW |
| D8 | `tool-043-prolactin-management-contract.ts:4`: `"PURE MODULE — zero ... system clock dependencies"` | Line 57 calls `Date.now()` inside `labFreshness()` | LOW |
| D9 | `docs/MRX Genius Cloud Unified R6.1/ONE-TOOL-STATE.md` | Still shows `OWNER_REVIEW` (2026-12-31), contradicting `ONE-TOOL-CLOSURE/ONE-TOOL-STATE.md` (`OWNER_ACCEPTED`, 2027-01-01) | MEDIUM |
| D10 | `TOOL-043/README.md` | Still says `لم تبدأ بعد` (not started) | LOW |

---

## 4. Prior Full-Suite Unrelated Failures (Separated — Not Modified)

Per `TOOL-043-ONE-TOOL-CLOSURE-COMPLIANCE-REPORT.md §4` (not re-run in this read-only Tool 043 review), the repository previously recorded **8110 passed / 8 failed / 5 skipped across 879 files**:

| Test File | Failures | Domain |
|---|---:|---|
| `tool-143-storage-stability-thermal-degradation-estimator.test.tsx` | 1 | Tool 143 |
| `phase10CheckoutDecomposition.test.ts` | 1 | Checkout |
| `guestFulfillmentSettlement.test.ts` | 1 | Fulfillment |
| `checkoutCountryRouting.test.ts` | 2 | Checkout |
| `seoRefreshPersistence.test.ts` | 2 | SEO |
| `pricingSingleSource.test.ts` | 1 | Pricing |

**These 8 failures remain outside Tool 043 scope. The full repository is NOT described as fully passing.**

---

## 5. Open Gaps & Blockers Register (Frozen — No Unauthorized Changes)

1. **BLOCKER (External):** `LAYER-CLOSURE-01` — Live Preview verification blocked by Vercel SSO / `"Resource provisioning failed"`.
2. **GAP (Governance):** 67 canonical `req_id`s missing from 104-row CSV; 49 rows have shifted `applicability` text; duplicate root CSV has 66 bad-column rows.
3. **GAP (Docs):** `TOOL-043-DEVELOPMENT-PROPOSALS.md` (`SPEC-R6.1-6.a`) missing; stale HEADs/counts/state files; `delivery.md` overclaims 100% and 390px RTL verification.
4. **GAP (Localization):** Majority of UI toolbar, badges, Boxes 4–6/8–12 bodies, gauge labels, warning codes, and PDF export template are hardcoded English / raw enum codes.
5. **GAP (Functionality / Safety):** `seek_physician` action unreachable; isolated `galactorrhea` @ `<=20` unhandled; `symptoms` unused in Box 4 & PDF; unescaped HTML in `pdf.tsx` `document.write()`; `panelDate` has no UI input; 120ms debounce unused; `DEGRADED` state never emitted; legacy adapter hardcodes `0.85/0.78`; `toolLogAdapter` save path contradicts zero-persistence wording.
6. **GAP (Tests):** Missing AR/RTL, keyboard/a11y, 390px responsive, `DEGRADED`, Box 7 warnings/CRITICAL alert, compact toggle, CSV export, OCR extraction/confirm, symptoms, and determinism/double-conversion component tests.
7. **GAP (Expansions):** No real image/PDF file upload (Expansion E); no optional feeling inputs or Mr. X-Steroid book link (Expansion C); limited pharmacology PK/PD depth (Expansion B).
8. **REVIEW REQUIRED (Clinical):** All prolactin thresholds, cabergoline titration hints, and referral language require qualified medical review; this audit does NOT provide clinical or regulatory certification.
