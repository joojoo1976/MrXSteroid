# Tool 062 — Legacy Clinical Model Retirement Record

- **Date:** 2026-11-29
- **Decision:** retire the age-specific PSA ceilings, the 0.75 ng/mL/year warning, the three PSA bands, the fabricated confidence and the 0–2.5 reference range from the shipped surface.
- **Authority for retirement:** absence of an approved clinical model and absence of D-C4/D-C5/D-CLIN, documented in `tool-062-medical-source-validation-2026-11-29.md`.
- **Not a deletion of history:** the pre-change files and their SHA-256 remain recorded in the R0 baseline; the old tests are replaced with negative and descriptive tests, and no Git history is rewritten.

## 1. Pre-change source hashes

| File | SHA-256 before retirement |
|---|---|
| `components/tools/tool-062-prostate-health-manager.tsx` | `466DDA7298B7F8D88DA06DE7A46E7D333FC4F53D2EDB9124802C7644D725772A` |
| `lib/tools/engines/tool-062-prostate-health-manager.ts` | `37B9508C1F1883CC323200AF361B88CF9727A35CC032F94E06174E541A45690C` |
| `lib/tools/engines/tool-062-prostate-health-manager.test.ts` | `A85D2E6E6FAB69CD6B8A9107BD9DCEA489ACBECFFD3A05FD19EF7B0895401F47` |
| `lib/tools/schemas/tool-062-prostate-health-manager.ts` | `1048ADC46AA8499EA8FD7DDFBB55FA494179134DAD4E0AEE34DCC907B7BB883F` |
| `lib/tools/adapters/tool-062-prostate-health-manager.ts` | `87D94E33FCF4A0DEE4C817961F7BCE18970AAAEB5BD8CC1AA0AF669DEF9DC2A1` |
| `i18n/tool-062-prostate-health-manager.json` | `25127736510AC2993EF7B204A995210E13EB87876F6C7A14C73221110751FD01` |

The old files are recoverable from Git history at HEAD `755e61ce725fb7b68437f32817ff3b35d89b7a5f`; no commit or history rewrite was performed in this cycle.

## 2. Retired behaviours and reasons

| Retired behaviour | Old source | Reason |
|---|---|---|
| Age ceiling `<40 = 2.0` | Engine `agePsaCeiling(age)` | No source found; Oesterling 1993 starts at 40–49 = 2.5 |
| Age ceilings `2.5 / 3.5 / 4.5 / 6.5` | Engine | 1993 95th-percentile reference cohort, not an individual diagnostic model |
| Automatic `psa_above_age_reference` | Engine | Implies an approved threshold and individual classification |
| `psa_delta_1y` and `>0.75` warning | Engine | Interval unverified; AUA/SUO 2023 says velocity must not be the sole indication |
| `age-normal / above-age-ceiling / notably-elevated` | Engine | Invented bands; the `ceiling × 2` cutoff has no source |
| Confidence `0.85 / 0.75` | Adapter | No calibration; confidence must be null |
| Reference range `0–2.5` | Adapter | Not universal and not approved |
| Defaults `age=55`, `psa=3.0` | Component | Empty-first and no implied normal value |
| Auto-draft and Bio-Dashboard save | Component | W18 not approved; health values must not be persisted |
| Fixed `1970-01-01` timestamp | Component | Fake time; actual timestamp required |
| `buildAiContext` import | Component | No approved AI transfer |
| `ProstateHealthInputSchema` without age and without strictness | Schema | Not a strict contract; age field removed |
| `z.any()` envelope fields | Schema | No structural validation |
| Old 3-test golden file | Engine test | Tests encoded the unapproved model |

## 3. Replacement behaviour

| New behaviour | Where | Test |
|---|---|---|
| Strict input `{current_psa_ng_ml, previous_psa_ng_ml}`; extra `age` rejected | `schemas/tool-062...` | schema test |
| Arithmetic difference and percentage only | `engines/tool-062...` | engine test |
| `clinical_assessment / risk / screening / velocity = NOT_AVAILABLE` | `r6/...-pipeline.ts` | pipeline test |
| `reference_range = null`, `confidence = null`, `dataQuality = not_assessed` | pipeline | pipeline test |
| Empty-first UI, five states, 12 boxes, CORE-5 | component/genius | UI test |
| Arabic-Indic digit and Arabic decimal separator support | contract | contract + UI test |
| Local CSV with explicit N/A fields | genius/contract | contract test |
| No storage, no AI, no rating | component/genius/AI route | UI + AI test |

## 4. Test replacement ledger

| Old test expectation | New expectation |
|---|---|
| `psa_ceiling = 2.5` at age 45 | no ceiling field; schema rejects added age |
| `band = 'age-normal'` at 2.0 | no band field; engine test asserts absence |
| `psa_ceiling = 3.5`, band `above-age-ceiling`, rapid-rise warning | `psa_difference = 1.0`, direction, and no warning field |
| `<40` ceiling 2 and `≥70` ceiling 6.5 | no age input; age is rejected by strict schema |
| Adapter asserts `psa_ceiling=3.5` and `PSA_BAND` | adapter asserts `psa_difference=0.6`, `PSA_DIFFERENCE`, no `PSA_BAND` |

## 5. Boundary statement

Retirement is **not** evidence that the new arithmetic is clinically useful. It is evidence that the product no longer presents an unapproved clinical model. The clinical fields remain blocked until a separate approved model and source pack exist. No future model may be introduced by restoring these old constants.
