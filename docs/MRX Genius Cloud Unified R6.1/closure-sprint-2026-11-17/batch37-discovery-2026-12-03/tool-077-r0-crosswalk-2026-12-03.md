# Tool 077 — R0 Discovery and Legacy Baseline

**Tool:** `mrx.tool.077-nitric-oxide-optimizer`
**Baseline commit:** `dcc58096ce64c4315efcd080d23e76012bfa4d95`
**Baseline tree:** `a82731387d7452595703a950faf4bb0a763fa214`
**Captured:** 2026-12-03
**Mode:** read-only discovery. No source was reset, reconstructed from `main`, or rewritten from a report.

## 1. Baseline files and hashes

The machine-readable inventory is `artifacts/tool-077-r0-hashes.json`. Fourteen files were captured; the primary seven are copied byte-for-byte under `artifacts/tool-077-r0-source/` and the generic category route is copied as shared route context. All eight copies match their originals.

| # | File | Bytes | Lines | SHA-256 |
| ---: | --- | ---: | ---: | --- |
| 1 | `components/tools/tool-077-nitric-oxide-optimizer.tsx` | 10,250 | 149 | `95E1AEAC5C2EE1EB4F805EAB8D538699E9F56D8445423D46BBE8DF459EFF360E` |
| 2 | `lib/tools/engines/tool-077-nitric-oxide-optimizer.ts` | 2,882 | 93 | `3EA35471870706D1755A189BA1D6B875F874657D386EAC84ABB58A07CA5B17A6` |
| 3 | `lib/tools/engines/tool-077-nitric-oxide-optimizer.test.ts` | 1,209 | 32 | `B45F9D1390EF3001BD32F12AE94729229AF50520F6F9C359E5E4AE82B9D09930` |
| 4 | `lib/tools/schemas/tool-077-nitric-oxide-optimizer.ts` | 1,200 | 38 | `98AE32A6D330C138D401B525590909AA0D6919DA08DFF691BBBCDE4881485684` |
| 5 | `lib/tools/adapters/tool-077-nitric-oxide-optimizer.ts` | 2,859 | 87 | `5EA7392C79839032507770C7D0B09412B0272C51673F5F6D4CDD801BA3E23054` |
| 6 | `i18n/tool-077-nitric-oxide-optimizer.json` | 2,159 | 35 | `B9F23D09A3040BE5121CDE700FB8D8ABA82869D0598CE34F93632AEF4D2F6C38` |
| 7 | `app/smarttools/tool-077-nitric-oxide-optimizer/page.tsx` | 374 | 10 | `D3BA7101FBCD9C40AD9057A4B78DEB8EF72F94944E88C5BE6AE6CBCD9BAE5C76` |
| 8 | `lib/tools/registry.ts` | 107,157 | 511 | `39891CB920E35838C93F899E6EB6EA5461AC4B1567AB55814957178F74B2F638` |
| 9 | `lib/tools/categories.ts` | 23,042 | 387 | `43F6AFB05417DD8182482CDA12374DB12DB45DE86DDCFE60679FD6C62B4E2938` |
| 10 | `lib/tools/smartToolsCatalog8.ts` | 17,991 | 36 | `C5C58A5F8889D06863EB39840544CFF105792AB83A6BE6F62FA5A456FCC0550F` |
| 11 | `lib/legacy-routes.ts` | 27,187 | 378 | `77AABC42C935231CA00E42690BE1576298F5CCA6D36B796B516E09F72569BECE` |
| 12 | `lib/tools/r6/manifest.ts` | 8,648 | 204 | `245997FA6365589D21027109B41C7AE7DF647D17856ED971A020DB9B406592A0` |
| 13 | `components/smarttools/SmartToolsAIExperience.tsx` | 1,922 | 42 | `B4605CBA9A0AC76F637C30E89A1A72E95EF82E8D6320739A736D12B403E369CA` |
| 14 | `app/smarttools/[category]/[tool]/page.tsx` | 6,036 | 129 | `351E7CBEA48F863AFB0305CFFB3E950E814F91C00319B4CEBDA982AF8026F4C3` |

## 2. Observed legacy behaviour (findings F1–F12)

| ID | Finding | Evidence | Disposition |
| --- | --- | --- | --- |
| F1 | Five default values are loaded as if they were user-entered: `daily` nitrate, 3 aerobic days, no mouthwash, no citrulline, no UVA | component lines 35–41 | remove defaults; start EMPTY |
| F2 | A deterministic 0–100 “NO optimization score” is built from arbitrary weights: baseline 25, nitrate +30/+20/+10, exercise +25/+15, citrulline +15, UVA +10, mouthwash −25 | engine lines 38–76 | not a validated instrument; must be replaced by descriptive observations |
| F3 | Bands `optimized-no-signaling`, `favorable-no-production`, `suboptimal-no-support`, `depleted-no-pathway` are inferred at 80/60/35 | engine lines 78–85 | score and band are unsupported clinical classifications |
| F4 | The result card displays the score, the band and `JSON.stringify` AI context to the user | component lines 124–133 | raw JSON is not a typed user report |
| F5 | A draft is auto-saved to browser storage on every change and loaded on mount | component lines 49–52 and 66–72; `saveDraft`/`loadDraft` imports line 8 | unapproved persistence; unconfirmed draft values can reappear |
| F6 | “Save to Bio-Dashboard” calls `commitDashboardSnapshot` | component lines 74–84; adapter lines 70–85 | unapproved database write path |
| F7 | AI context uses a fabricated `1970-01-01T00:00:00.000Z` timestamp | component line 59 | false timestamps in result context |
| F8 | Confidence is hard-coded to `0.75`; reference range is `60–100 score` with no source, population or method | adapter lines 32–44 | fake precision and unsourced reference range |
| F9 | Output schema uses `z.array(z.any())`, `z.any()` for findings/provenance/SEO and is not `.strict()` | schema lines 23–37 | no strict result validation; unexpected keys not rejected |
| F10 | There is no R6 contract, pipeline, manifest exemption or own GENIUS boxes; only a flat redirect plus the generic dynamic route | absent files listed in section 5; `lib/tools/r6/manifest.ts` exemption list ends at Tool 076 | generic shell adds C1–C12 boxes without a typed result guard |
| F11 | Arabic copy has 14 keys per locale, but status codes such as `optimized-no-signaling` are rendered untranslated | i18n file; component line 125 | bilingual status/result contract incomplete |
| F12 | Tests are two engine numeric tests only | `tool-077-nitric-oxide-optimizer.test.ts` lines 1–32 | no boundary, strict-contract, privacy, persistence, route or AI-consent coverage |

## 3. Preserved behaviour

- Dietary nitrate is the enum `rarely | occasional | daily | high_daily`; aerobic days are an integer 0–7.
- Mouthwash, citrulline and UVA exposure are booleans; the schema bounds are preserved.
- The warning codes for low nitrate, sedentary routine and antiseptic mouthwash are preserved as draft vocabulary, not as clinical conclusions.
- The disclaimer states the tool is educational and not a clinical nitric-oxide measurement.
- The flat route remains a permanent redirect to the hierarchical canonical route.

## 4. Test and typecheck baseline

- Focused tests (077, 078, 079 engines plus the 076–080 adapter suite): **4 files / 11 tests PASS**. Log: `artifacts/logs/r0-focused-tests.log`.
- TypeScript: `npx tsc --noEmit` exit **0**. Log: `artifacts/logs/r0-tsc.log`.
- The tests were executed in the populated sibling worktree after an explicit SHA-256 comparison of all six 077–079 component/engine files with this baseline; all six matched. The discovery worktree has no `node_modules` and did not gain one.

## 5. Gaps carried into the ledger

- No canonical `app/smarttools/medical-monitoring/tool-077.../page.tsx`; the registered hierarchical URL resolves only through the generic `[category]/[tool]` route.
- No `lib/tools/r6/tool-077-...-contract.ts` or `...-pipeline.ts`.
- No Tool 077 entry in the R6 manifest exemption set and no own GENIUS-12 boxes.
- No owner approval for score/band interpretation, clinical claims, persistence, history, rating or AI transfer.
- No E4/E5 independent review, deployment or production observation.
