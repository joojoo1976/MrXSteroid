# Tool 075 — R0 Baseline Crosswalk

**Baseline:** `27dadc89d9dd2068369dc408819d91b4a7076e98` (latest `main`, after Tool 074)  
**Tool:** `mrx.tool.075-arterial-health-manager`  
**Category / canonical route:** Medical Monitoring · `/smarttools/medical-monitoring/tool-075-arterial-health-manager`  
**Legacy flat route:** `/smarttools/tool-075-arterial-health-manager` → 308 hierarchical redirect  
**Captured:** 2026-12-03, before any Tool 075 edit.

## 1. Baseline inventory

Fourteen files were hashed from the baseline commit and copied byte-for-byte into `artifacts/tool-075-r0-source/`. The complete hash list is in `artifacts/tool-075-r0-hashes.json`.

| File | Bytes | SHA-256 (prefix) |
| --- | ---: | --- |
| `components/tools/tool-075-arterial-health-manager.tsx` | 12,110 | `ABAFCA42` |
| `lib/tools/engines/tool-075-arterial-health-manager.ts` | 3,406 | `C650B774` |
| `lib/tools/engines/tool-075-arterial-health-manager.test.ts` | 2,093 | `9FC3679E` |
| `lib/tools/schemas/tool-075-arterial-health-manager.ts` | 1,432 | `2A6078A0` |
| `lib/tools/adapters/tool-075-arterial-health-manager.ts` | 3,791 | `828C3AB1` |
| `lib/tools/adapters/tool-071-075-batch.test.ts` | 3,832 | `9ECA01B7` |
| `i18n/tool-075-arterial-health-manager.json` | 1,871 | `3DF4D8A8` |
| `lib/tools/registry.ts` | 107,157 | `39891CB9` |
| `lib/tools/categories.ts` | 23,042 | `43F6AFB0` |
| `lib/tools/smartToolsCatalog7.ts` | 18,733 | `4378FE7C` |
| `lib/legacy-routes.ts` | 27,187 | `77AABC42` |
| `lib/tools/r6/manifest.ts` | 8,174 | `65EA2840` |
| `components/smarttools/SmartToolsAIExperience.tsx` | 1,809 | `95562661` |
| `app/smarttools/tool-075-arterial-health-manager/page.tsx` | 375 | `2C1DCB09` |

The UI hash matches the independent forensic audit's primary-file hash `ABAFCA42A5F57D7B1E832D8E09FE488937B39F3D198233DDE1D20D1C0078EEAA`.

## 2. Findings and dispositions

| ID | Observed legacy behaviour | Risk | Disposition |
| --- | --- | --- | --- |
| F1 | A 0–100 `arterial_risk_score` is assembled from hand-set points (10 base; 30/15 for pulse pressure ≥65/≥50; 20/10 for age ≥55/≥40; 25 for smoking; 20/10 for each ratio cutoff). | Invented risk model with no source, validation or calibration. | **REMOVE** the score; return literal `NOT_AVAILABLE`. |
| F2 | `stiffness_risk_band` labels the score low/moderate/elevated and is presented as “vascular compliance tier”. | Claims to measure arterial stiffness; no stiffness measurement (cfPWV/ABI) exists. | **REMOVE** the band; return literal `NOT_AVAILABLE`. |
| F3 | Ratio cutoffs 2.0/3.5 (TG/HDL) and 3.8/5.0 (TC/HDL) add points. | Cutoffs vary by population and are not standardised. | **REMOVE** cutoffs; ratios are arithmetic only. |
| F4 | Age ≥40/≥55 and smoking add fixed points. | No validated outcome model; double counting and arbitrary weights. | **REMOVE** scoring; record age/smoking as unscored context only. |
| F5 | Inputs start with 32 / 120 / 78 / 185 / 52 / 95 and draft state is loaded from storage. | Fabricated normal-looking data and persistence without approval. | **REMOVE** defaults and auto-draft; start EMPTY. |
| F6 | `Number('')` becomes `0` in the draft parser. | Empty values could be coerced into invalid/zero physiology. | **REMOVE** coercion; empty is empty. |
| F7 | AI context is built with a fake `1970-01-01T00:00:00.000Z` timestamp and raw result JSON. | Health data could leave the page with a false time and no approval. | **REMOVE** AI context/transfer. |
| F8 | “Save to Bio-Dashboard” calls `commitDashboardSnapshot`. | Unapproved persistence of health data. | **REMOVE** snapshot/DB save. |
| F9 | Input and output schemas are non-strict; `keyFindings`, `provenance` and `seoLinks` are `z.any()`; adapter calls the engine directly. | Unknown keys and raw engine output escape the guard. | **REPLACE** with strict schemas and a six-stage guarded pipeline. |
| F10 | No Tool 075 pipeline, no custom GENIUS, no result state model, raw JSON output. | No canonical envelope or honest UI states. | **BUILD** pipeline, GENIUS-12 and EMPTY/PARTIAL/INVALID/FULL/DEGRADED. |
| F11 | Disclaimer implies CAC/CIMT are “definitive” and repeats stiffness/risk claims. | Overstates what the tool and the named tests establish. | **REPLACE** with source-scoped limitations; no diagnosis. |

## 3. Retained inputs

The legacy bounds are retained because they are plausibility bounds, not treatment thresholds:

- systolic 70–240 mmHg; diastolic 40–150 mmHg; systolic > diastolic.
- age 20–90 years, optional and unscored.
- total cholesterol 100–500 mg/dL, HDL 10–150 mg/dL, triglycerides 30–1000 mg/dL, all optional.
- smoking status optional, unscored.

## 4. Shared touchpoints

The rebuild touches the catalog description, the R6 manifest exemption, and the shared AI-shell exclusion. It does **not** touch the registry identity, route hierarchy, Tool 074 implementation, database, RLS, migrations, environment or deployment configuration.
