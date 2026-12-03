# Tool 079 — Independent Discovery and Batch 17 Condition

**Tool:** `mrx.tool.079-fat-metabolism-calculator`
**Baseline commit:** `dcc58096ce64c4315efcd080d23e76012bfa4d95`
**Baseline tree:** `a82731387d7452595703a950faf4bb0a763fa214`
**Captured:** 2026-12-03
**Mode:** read-only discovery. No source was reset, reconstructed or re-implemented.

## 1. Baseline files and hashes

The machine-readable inventory is `artifacts/tool-079-r0-hashes.json`. Fourteen files were captured; the primary seven are copied byte-for-byte under `artifacts/tool-079-r0-source/` with the generic route as shared context. All eight copies match their originals.

| # | File | Bytes | Lines | SHA-256 |
| ---: | --- | ---: | ---: | --- |
| 1 | `components/tools/tool-079-fat-metabolism-calculator.tsx` | 12,030 | 164 | `9765EC16062E91EF0A2ED8DA578F3F151937AC1BA75E6E72C931119F29B6B71A` |
| 2 | `lib/tools/engines/tool-079-fat-metabolism-calculator.ts` | 3,304 | 98 | `958643F8856AF38F6EF7A77A8A160719F9DF4D8B7FC69763E23C5F4F62D14330` |
| 3 | `lib/tools/engines/tool-079-fat-metabolism-calculator.test.ts` | 1,069 | 32 | `246A11064F5A8299544933F5D079BE00BEFA6DA2D048F97F12ED1467D4F50B5F` |
| 4 | `lib/tools/schemas/tool-079-fat-metabolism-calculator.ts` | 1,369 | 41 | `693BCADA6109DF49F7C1DB6EB8156ECDF83EE73AD491374BC35BACA020D020FE` |
| 5 | `lib/tools/adapters/tool-079-fat-metabolism-calculator.ts` | 3,272 | 101 | `D20DDAA834CA7258A5FCEE79DD673CB8985A5DE9EB56A5175DF9781AF9DA4F50` |
| 6 | `i18n/tool-079-fat-metabolism-calculator.json` | 2,064 | 33 | `B647FE656AA941B3326E70D469E58966F576DE7F81B47334D3FC223C782BA3CE` |
| 7 | `app/smarttools/tool-079-fat-metabolism-calculator/page.tsx` | 377 | 10 | `072F0FBE64469F5F2365148D664ABEA8F87919C780AFC320524CFBC0A352ECAE` |
| 8 | `lib/tools/registry.ts` | 107,157 | 511 | `39891CB920E35838C93F899E6EB6EA5461AC4B1567AB55814957178F74B2F638` |
| 9 | `lib/tools/categories.ts` | 23,042 | 387 | `43F6AFB05417DD8182482CDA12374DB12DB45DE86DDCFE60679FD6C62B4E2938` |
| 10 | `lib/tools/smartToolsCatalog8.ts` | 17,991 | 36 | `C5C58A5F8889D06863EB39840544CFF105792AB83A6BE6F62FA5A456FCC0550F` |
| 11 | `lib/legacy-routes.ts` | 27,187 | 378 | `77AABC42C935231CA00E42690BE1576298F5CCA6D36B796B516E09F72569BECE` |
| 12 | `lib/tools/r6/manifest.ts` | 8,648 | 204 | `245997FA6365589D21027109B41C7AE7DF647D17856ED971A020DB9B406592A0` |
| 13 | `components/smarttools/SmartToolsAIExperience.tsx` | 1,922 | 42 | `B4605CBA9A0AC76F637C30E89A1A72E95EF82E8D6320739A736D12B403E369CA` |
| 14 | `app/smarttools/[category]/[tool]/page.tsx` | 6,036 | 129 | `351E7CBEA48F863AFB0305CFFB3E950E814F91C00319B4CEBDA982AF8026F4C3` |

## 2. Observed legacy behaviour (findings F1–F11)

| ID | Finding | Evidence | Disposition |
| --- | --- | --- | --- |
| F1 | Defaults are loaded as real inputs: 80 kg, 15% body fat, 130 bpm exercise HR, 60 bpm resting HR, non-fasted | component lines 34–41 | remove defaults; start EMPTY |
| F2 | Max HR is hard-coded as `220 - 28` (age 28), but age is not an input | engine line 39 | the estimate is wrong for every other age and has no age field |
| F3 | Fat/carb oxidation and RER are generated from fixed thresholds and multipliers: 15/10 g/hr at HRR ≤ 0.2; 35 + (VO2max/45)×10 at ≤ 0.6; 60 + (HRR−0.6)×120 above; fasted ×1.25/×0.8 | engine lines 47–75 | arbitrary substrate model, not an accepted measurement |
| F4 | Point estimates are reported to 0.1 g/hr and RER to 0.01, implying precision the inputs do not support | engine lines 91–93 | remove false precision; descriptive ranges or no output |
| F5 | Auto-draft is written to browser storage on every change and loaded on mount | component lines 49–52 and 78–84; `saveDraft`/`loadDraft` imports line 8 | unapproved persistence |
| F6 | “Save to Bio-Dashboard” calls `commitDashboardSnapshot` | component lines 95–101 | unapproved database write path |
| F7 | AI context uses a fabricated `1970-01-01T00:00:00.000Z` timestamp | component line 71 | false timestamps in result context |
| F8 | Confidence is hard-coded to `0.72`; `referenceRange` is 20–55 g/hr with no source, method, population or measurement condition | adapter lines 32–44 | unsourced range and confidence; fake precision |
| F9 | Output schema uses `z.array(z.any())`, `z.any()` and is not `.strict()` | schema lines 26–40 | no strict result validation; unexpected keys not rejected |
| F10 | No R6 contract, pipeline, manifest exemption or own boxes; only a flat redirect plus the generic route | absent files; `lib/tools/r6/manifest.ts` exemption list ends at Tool 076 | generic shell boxes lack a typed result guard |
| F11 | Only two engine numeric tests exist; no boundary, strict-contract, persistence, privacy, route or AI-consent coverage | engine test lines 1–32 | E3-local legacy tests only |

## 3. Preserved behaviour

- Body weight 40–200 kg; optional body fat 5–50%; optional VO2max 20–85 mL/kg/min; exercise HR 50–210 bpm; resting HR 40–100 bpm.
- Fasted-state boolean and the educational disclaimer are preserved.
- Warning codes for postprandial insulin elevation and educational estimation are preserved as draft vocabulary.
- The flat route remains a permanent redirect to the hierarchical canonical route.

## 4. Test and typecheck baseline

- Focused tests: **4 files / 11 tests PASS**. Log: `artifacts/logs/r0-focused-tests.log`.
- TypeScript: `npx tsc --noEmit` exit **0**. Log: `artifacts/logs/r0-tsc.log`.
- Source hashes were compared with the populated test worktree; all six 077–079 component/engine files matched.

## 5. Batch 17 condition

The R5 execution plan places Tool 079 in **B18**, and B18 requires **“Batch 17 accepted”**:

- B17 (plan line 67): Restaurant Menu Label Calculator `tool-236-restaurant-macro-navigator`; FFMI & Body Fat Analyzer `bodyfat`; Water Retention Assessor `tool-014-water-retention`.
- B18 (plan line 68): Fat Metabolism Calculator `tool-079-fat-metabolism-calculator`; Fiber-Related Performance Observation Log `tool-238-fiber-type-adaptation-score`; Cycle Architect `cycle`.

Read-only evidence shows **Batch 17 is not accepted and is not technically complete**:

| B17 member | R6 contract/pipeline | Current observation |
| --- | --- | --- |
| `tool-014-water-retention` | Present (`tool-014-water-retention-contract.ts`, `tool-014-water-retention-pipeline.ts` + test) | The only B17 member with a complete R6 layer |
| `bodyfat` | **Absent** | Legacy engine/schema/component exist; no R6 contract, pipeline or manifest exemption |
| `tool-236-restaurant-macro-navigator` | **Absent** | Component and engine exist; no R6 contract or pipeline; no dedicated page route |

- No document in the repository records owner acceptance of Batch 17.
- Therefore B18 is **BLOCKED** at its prerequisite, independent of the technical state of Tool 079.
- A Tool 079 waiver must name the tool explicitly; it must not be represented as Batch 17 acceptance.

## 6. Gaps carried into the ledger

- No dedicated canonical route `app/smarttools/body-composition/tool-079.../page.tsx`; the hierarchical URL resolves through the generic route.
- No R6 contract/pipeline and no manifest exemption.
- No validated substrate-oxidation method, age input or measurement context; no persistence/history/rating approval.
- No E4/E5 review or deployment evidence.
