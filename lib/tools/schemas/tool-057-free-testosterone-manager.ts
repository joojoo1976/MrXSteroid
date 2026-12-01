/**
 * Tool #057 — Free Testosterone Manager (R6.1 strict contracts)
 *
 * Three user-supplied inputs only: total testosterone (ng/dL), SHBG (nmol/L)
 * and albumin (g/dL). Every object is strict, every number is finite and
 * bounded, and the result contract has no classification, no reference range and no
 * confidence: the descriptive result can only carry `NOT_AVAILABLE` for the
 * clinical assessment.
 */
import { z } from 'zod';

export const FREE_T_LIMITS = {
  totalTestNgDlMin: 10,
  totalTestNgDlMax: 3000,
  shbgNmolLMin: 5,
  shbgNmolLMax: 200,
  albuminGDlMin: 3,
  albuminGDlMax: 6,
  freeTPctMin: 0,
  freeTPctMax: 100,
} as const;

export const FREE_T_UNITS = {
  totalTest: 'ng/dL',
  shbg: 'nmol/L',
  albumin: 'g/dL',
  albuminGL: 'g/L',
  bindingCapacity: 'nmol/L',
  freeT: 'pg/mL',
  freeTNmolL: 'nmol/L',
  freePct: '%',
} as const;

export const FREE_T_FORMULA_ID = 'vermeulen-albumin-binding' as const;
export const FREE_T_CONSTANTS_ID = 'FREE_T_CONSTANTS_V1' as const;

const TotalTestSchema = z
  .number()
  .finite()
  .min(FREE_T_LIMITS.totalTestNgDlMin)
  .max(FREE_T_LIMITS.totalTestNgDlMax);

const ShbgSchema = z
  .number()
  .finite()
  .min(FREE_T_LIMITS.shbgNmolLMin)
  .max(FREE_T_LIMITS.shbgNmolLMax);

const AlbuminSchema = z
  .number()
  .finite()
  .min(FREE_T_LIMITS.albuminGDlMin)
  .max(FREE_T_LIMITS.albuminGDlMax);

export const FreeTestosteroneInputSchema = z
  .object({
    total_test_ng_dl: TotalTestSchema,
    shbg_nmol_l: ShbgSchema,
    albumin_g_dl: AlbuminSchema,
  })
  .strict();

export type FreeTestosteroneInput = z.infer<typeof FreeTestosteroneInputSchema>;

const DerivedNmolSchema = z.number().finite().positive().max(200);
const BindingCapacitySchema = z.number().finite().positive().max(100);

export const FreeTestosteroneResultSchema = z
  .object({
    total_test_ng_dl: TotalTestSchema,
    shbg_nmol_l: ShbgSchema,
    albumin_g_dl: AlbuminSchema,
    total_test_nmol_l: DerivedNmolSchema,
    albumin_g_l: z.number().finite().min(30).max(60),
    albumin_binding_capacity_nmol_l: BindingCapacitySchema,
    free_t_nmol_l: z.number().finite().positive().max(100),
    free_t_pg_ml: z.number().finite().positive(),
    free_t_pct: z.number().finite().positive().max(FREE_T_LIMITS.freeTPctMax),
    free_t_pg_ml_display: z.number().finite().positive(),
    free_t_pct_display: z.number().finite().positive().max(FREE_T_LIMITS.freeTPctMax),
    formula_id: z.literal(FREE_T_FORMULA_ID),
    constants_id: z.literal(FREE_T_CONSTANTS_ID),
  })
  .strict();

export type FreeTestosteroneResult = z.infer<typeof FreeTestosteroneResultSchema>;

/**
 * The only result the UI may render. `reference_range`, `status_classification`
 * and `clinical_assessment` are literal NOT_AVAILABLE/null values, so a renderer
 * cannot add a range or a low/normal/high label without failing validation.
 */
export const FreeTestosteroneDescriptiveResultSchema = FreeTestosteroneResultSchema.extend({
  unit: z.literal(FREE_T_UNITS.freeT),
  clinical_assessment: z.literal('NOT_AVAILABLE'),
  clinical_assessment_reason: z.literal('PENDING_D_C4_D_CLIN'),
  status_classification: z.literal('NOT_AVAILABLE'),
  reference_range: z.null(),
}).strict();

export type FreeTestosteroneDescriptiveResult = z.infer<
  typeof FreeTestosteroneDescriptiveResultSchema
>;
