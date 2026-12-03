# Tool 074 — R0 Discovery and Legacy Baseline

**Tool:** `mrx.tool.074-blood-pressure-tracker`  
**Baseline commit:** `d0e64696e9921bfc46d6460ad44aaea3c46607cb`  
**Baseline tree:** `8317c667308894e0c39ce7488e0321d62a7a0a28`  
**R0 captured:** 2026-12-02T23:03:49.214Z  
**Mode:** read-only discovery. No source was reset, reconstructed from \`main\`, or rewritten from a report.

## 1. Baseline files and hashes

The machine-readable inventory is `tool-074-r0-hashes.json`. Fourteen files were captured; the first seven are the primary legacy implementation files and are copied byte-for-byte under `artifacts/tool-074-r0-source/`.

| # | File | Bytes | SHA-256 |
| ---: | --- | ---: | --- |
| 1 | `components/tools/tool-074-blood-pressure-tracker.tsx` | 9,886 | `D080C520F5651706B7A4D3F149CE5F62352560705BA30D263CDE2879CCAB72FF` |
| 2 | `components/tools/tool-074-blood-pressure-tracker.dom.test.tsx` | 2,416 | `F20550D62CA5A7CA1748238659185D62BB579C884470FA9540C3E9BFC010746D` |
| 3 | `lib/tools/engines/tool-074-blood-pressure-tracker.ts` | 2,439 | `B1D02B5909C0770828F18C20B749357F8C8183384E67978E696CFAD454981DA7` |
| 4 | `lib/tools/engines/tool-074-blood-pressure-tracker.test.ts` | 2,638 | `831AB87EE0B573FD33984FEE4716B5C14284F5343EC5078C95A815B4C3C73E35` |
| 5 | `lib/tools/schemas/tool-074-blood-pressure-tracker.ts` | 1,411 | `03DA951A4022DCED7BD9672D9B7C30F87F097FD34DDB3645724981145931F55A` |
| 6 | `lib/tools/adapters/tool-074-blood-pressure-tracker.ts` | 3,240 | `44D90A54A9A2BB2DA93F020606CAE004DFC753126BA0D25C8ED13C26264CEFDE` |
| 7 | `i18n/tool-074-blood-pressure-tracker.json` | 4,299 | `70882B15954B34AF80F2D5C2FE21412703249721D9912F5B3C16CC8CDFB0FF89` |
| 8 | `app/smarttools/tool-074-blood-pressure-tracker/page.tsx` | 374 | `72EE7B6526244C4F45C4673BF0AA07878532A304C00EC4D4E00352508956EA42` |
| 9 | `lib/tools/registry.ts` | 107,157 | `39891CB920E35838C93F899E6EB6EA5461AC4B1567AB55814957178F74B2F638` |
| 10 | `lib/tools/categories.ts` | 23,042 | `43F6AFB05417DD8182482CDA12374DB12DB45DE86DDCFE60679FD6C62B4E2938` |
| 11 | `lib/tools/smartToolsCatalog7.ts` | 18,552 | `4BE497B22F7BE35682FDF0872A486D4572648643751AD3F898EBE4507C670BA1` |
| 12 | `lib/legacy-routes.ts` | 27,187 | `77AABC42C935231CA00E42690BE1576298F5CCA6D36B796B516E09F72569BECE` |
| 13 | `lib/tools/r6/manifest.ts` | 7,918 | `BE310DD764B3BD7F5A4F4B05442BF0DDC99B9507BB3A6616087C02B7073AF81C` |
| 14 | `components/smarttools/SmartToolsAIExperience.tsx` | 1,760 | `3DFC50824A7664DAB779C7419643AAB9B0459CFD28B1F27B2232EBC43069FBE7` |

The legacy source directory contains 8 byte-identical copies (the seven primary files plus the flat redirect page). The route copy is 374 bytes, not the PowerShell-normalized 368-byte copy produced during the first pass; the exact Git blob bytes were restored and re-hashed.

## 2. Observed legacy behaviour (findings F1–F11)

| ID | Finding | Evidence | Disposition |
| --- | --- | --- | --- |
| F1 | Defaults `120/80` were loaded as real input | legacy UI lines 40–43 | removed; start EMPTY |
| F2 | Empty input was coerced to zero with `Number(value \|\| 0)` | legacy UI lines 102 and 105 | removed; empty remains empty |
| F3 | `heart_rate_bpm` was accepted but unused | legacy schema line 11 | removed from input; no approved purpose |
| F4 | Engine emitted free-text `warnings` including non-clinical codes | legacy engine lines 22–50 | warnings retired; guidance is deterministic UI copy |
| F5 | Engine marked a severe reading as an “immediate emergency” | legacy comment and warning string | replaced by AHA repeat/symptom-dependent guidance; no emergency determination |
| F6 | Severity used `>180 or >120` correctly for severe range, but the source and boundary audit were not recorded in the UI | legacy engine | preserved exactly; boundary cases now tested |
| F7 | Adapter passed the raw engine result into the envelope | legacy adapter `buildBloodPressureOutput` | replaced by guarded pipeline and validated result |
| F8 | Schema used `z.any()` for `keyFindings`, `provenance` and `seoLinks` | legacy schema lines 28–30 | replaced with typed strict schemas |
| F9 | UI auto-saved a draft and offered “Save to Bio-Dashboard” | legacy UI lines 51–57 and 79–89 | removed; no persistence or DB call |
| F10 | UI exposed an “AI context” block with a fabricated `1970-01-01` timestamp | legacy UI lines 62–67 and 127 | removed; no AI context or transfer |
| F11 | Catalog description advertised “BP trend with threshold projection” | `smartToolsCatalog7.ts` | rewritten to one-reading AHA/ACC category scope; no trend/projection claim |

## 3. Preserved behaviour

- Adult SBP/DBP plausibility bounds 70–240 and 40–150 mmHg.
- AHA/ACC ordinary adult categories: Normal, Elevated, Stage 1, Stage 2, and above 180/120 severe range.
- MAP = `DBP + (SBP − DBP) / 3`, reported to one decimal.
- Pulse pressure = `SBP − DBP`.
- Severe readings require a repeat after at least one minute, clinician contact if persistent, and emergency services only when serious symptoms are present.
- No emergency branch is inferred from numbers alone.
- The flat route remains a permanent redirect to the hierarchical canonical route.

## 4. Gaps carried into the ledger

- No owner approval for diagnosis, emergency determination, treatment targets, medication changes, trends or risk prediction.
- No E4/E5 independent clinical review, deployment or production observation.
- No approved persistence, history, rating or AI transfer path.
- Those gaps are recorded as BLOCKED or PENDING; they are not converted to PASS by source inspection or local tests.
