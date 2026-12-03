# Tool 078 — R0 Discovery and Legacy Baseline

**Tool:** `mrx.tool.078-endothelial-health-manager`
**Baseline commit:** `dcc58096ce64c4315efcd080d23e76012bfa4d95`
**Baseline tree:** `a82731387d7452595703a950faf4bb0a763fa214`
**Captured:** 2026-12-03
**Mode:** read-only discovery. No source was reset, reconstructed from `main`, or rewritten from a report.

## 1. Baseline files and hashes

The machine-readable inventory is `artifacts/tool-078-r0-hashes.json`. Fourteen files were captured; the primary seven are copied byte-for-byte under `artifacts/tool-078-r0-source/` with the generic route as shared context. All eight copies match their originals.

| # | File | Bytes | Lines | SHA-256 |
| ---: | --- | ---: | ---: | --- |
| 1 | `components/tools/tool-078-endothelial-health-manager.tsx` | 11,261 | 159 | `39EF19EF07C12ECE3AEACB31209841EACD12E246387B0E4C48ABB9742412A9C2` |
| 2 | `lib/tools/engines/tool-078-endothelial-health-manager.ts` | 3,039 | 99 | `ED87188E5C3E058475CC6A6CDEA6AA0C6CB0A5B8732204EAB197CCE941B1FA58` |
| 3 | `lib/tools/engines/tool-078-endothelial-health-manager.test.ts` | 1,344 | 35 | `C1B79EB7E01A4B26454131E87A825F44EB3E3679693E699BBF61BE4F9A20DB4B` |
| 4 | `lib/tools/schemas/tool-078-endothelial-health-manager.ts` | 1,336 | 39 | `9B21364F820258D76DE513314587932C0F1C2C33407EF5F3FD0D89BF1C152CEF` |
| 5 | `lib/tools/adapters/tool-078-endothelial-health-manager.ts` | 3,126 | 87 | `13DC560919531ABFBDA72828459F6ECFBF5F21A74F19F9DF53CD353F72B3ABCB` |
| 6 | `i18n/tool-078-endothelial-health-manager.json` | 1,770 | 29 | `9DFE863034996953BF7F484CBA4C071D8D864A46FDC8727ED4042FE18F179585` |
| 7 | `app/smarttools/tool-078-endothelial-health-manager/page.tsx` | 378 | 10 | `0B1607F507B5F80871656C37E2FF4A5048603B7E05BEF8917378615DFA7EBEED` |
| 8 | `lib/tools/registry.ts` | 107,157 | 511 | `39891CB920E35838C93F899E6EB6EA5461AC4B1567AB55814957178F74B2F638` |
| 9 | `lib/tools/categories.ts` | 23,042 | 387 | `43F6AFB05417DD8182482CDA12374DB12DB45DE86DDCFE60679FD6C62B4E2938` |
| 10 | `lib/tools/smartToolsCatalog8.ts` | 17,991 | 36 | `C5C58A5F8889D06863EB39840544CFF105792AB83A6BE6F62FA5A456FCC0550F` |
| 11 | `lib/legacy-routes.ts` | 27,187 | 378 | `77AABC42C935231CA00E42690BE1576298F5CCA6D36B796B516E09F72569BECE` |
| 12 | `lib/tools/r6/manifest.ts` | 8,648 | 204 | `245997FA6365589D21027109B41C7AE7DF647D17856ED971A020DB9B406592A0` |
| 13 | `components/smarttools/SmartToolsAIExperience.tsx` | 1,922 | 42 | `B4605CBA9A0AC76F637C30E89A1A72E95EF82E8D6320739A736D12B403E369CA` |
| 14 | `app/smarttools/[category]/[tool]/page.tsx` | 6,036 | 129 | `351E7CBEA48F863AFB0305CFFB3E950E814F91C00319B4CEBDA982AF8026F4C3` |

## 2. Observed legacy behaviour (findings F1–F13)

| ID | Finding | Evidence | Disposition |
| --- | --- | --- | --- |
| F1 | Defaults are loaded as real inputs: SBP 118, glucose empty, CRP empty, non-smoker, no androgen therapy, 30 aerobic minutes | component lines 35–42 | remove defaults; start EMPTY |
| F2 | A 0–100 “endothelial dysfunction risk score” is computed from arbitrary points: baseline 15; SBP +25/+15; glucose +25/+12; CRP +20/+10; smoker +20; androgen +8; exercise −15/−8 | engine lines 34–82 | unsupported score; replace with descriptive observations |
| F3 | Bands `pronounced-endothelial-impairment`, `moderate-dysfunction-risk`, `mild-endothelial-stress`, `resilient-intact` are inferred at 70/45/25 | engine lines 84–91 | clinical-sounding classifications without a validated instrument |
| F4 | The result card displays the score, band and raw `JSON.stringify` context | component lines 134–143 | raw JSON is not a typed user report |
| F5 | Auto-draft is written to browser storage on every change and loaded on mount | component lines 50–53 and 79–85; `saveDraft`/`loadDraft` imports line 8 | unapproved persistence; stale draft can reappear |
| F6 | “Save to Bio-Dashboard” calls `commitDashboardSnapshot` | component lines 88–98 | unapproved database write path |
| F7 | AI context uses a fabricated `1970-01-01T00:00:00.000Z` timestamp | component line 72 | false timestamps in result context |
| F8 | Confidence is `0.78` for manual source and `0.70` otherwise; the published reference range is **0–25 score** while the result is **0–100** | adapter lines 32–44; schema lines 18–21 | internal contradiction: a 0–100 score is compared to a 0–25 reference range |
| F9 | Output schema uses `z.array(z.any())`, `z.any()` for findings/provenance/SEO and is not `.strict()` | schema lines 24–38 | no strict result validation; unexpected keys not rejected |
| F10 | There is no R6 contract, pipeline, manifest exemption or own boxes; only a flat redirect plus the generic dynamic route | absent files; `lib/tools/r6/manifest.ts` exemption list ends at Tool 076 | generic shell adds C1–C12 boxes without a typed result guard |
| F11 | Arabic i18n has 11 keys per locale; the band/status code is rendered untranslated | i18n file; component line 135 | bilingual result contract incomplete |
| F12 | Only two engine numeric tests exist | engine test lines 1–35 | no boundary, strict-contract, privacy, persistence, route or AI-consent coverage |
| F13 | Inputs include optional fasting glucose and hs-CRP, but no unit-system conversion, no collection conditions and no provenance of measurement | schema lines 8–13; component lines 112–127 | values can be entered without the context needed to interpret them |

## 3. Preserved behaviour

- SBP bound 80–220 mmHg; optional fasting glucose 50–300 mg/dL; optional hs-CRP 0.1–20 mg/L; aerobic movement 0–180 minutes.
- Boolean smoker/vaper and androgen-therapy flags are preserved.
- Warning codes for hypertensive pressure, hyperglycemia, elevated CRP, smoking/vaping and educational-screen status are preserved as draft vocabulary.
- The disclaimer states educational screening and no clinical measurement.
- The flat route remains a permanent redirect to the hierarchical canonical route.

## 4. Test and typecheck baseline

- Focused tests: **4 files / 11 tests PASS**. Log: `artifacts/logs/r0-focused-tests.log`.
- TypeScript: `npx tsc --noEmit` exit **0**. Log: `artifacts/logs/r0-tsc.log`.
- The source hashes were compared with the populated test worktree before the run; all six 077–079 component/engine files matched.

## 5. Gaps carried into the ledger

- No canonical dedicated route `app/smarttools/medical-monitoring/tool-078.../page.tsx`; the hierarchical URL resolves only via the generic dynamic route.
- No `lib/tools/r6/tool-078-...-contract.ts` or `...-pipeline.ts`.
- No Tool 078 exemption in the R6 manifest and no own GENIUS-12 boxes.
- No approved reference range, score, band, persistence, history, rating or AI-transfer decision.
- No E4/E5 review or deployment evidence.
