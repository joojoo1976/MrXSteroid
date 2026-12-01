/**
 * Tool #058 — Androgenic Balance Calculator (strict R6.1 contracts).
 * No untyped escape hatch, no open object, no clinical band, no reference range.
 */
import { z } from 'zod';

export const ANDROGENIC_BALANCE_LIMITS = {
  dht_ng_dl: { min: 5, max: 500 },
  testosterone_ng_dl: { min: 50, max: 3000 },
  estradiol_pg_ml: { min: 2, max: 500 },
} as const;

export const AndrogenicBalanceInputSchema = z
  .object({
    dht_ng_dl: z.number().finite().min(ANDROGENIC_BALANCE_LIMITS.dht_ng_dl.min).max(ANDROGENIC_BALANCE_LIMITS.dht_ng_dl.max),
    testosterone_ng_dl: z
      .number()
      .finite()
      .min(ANDROGENIC_BALANCE_LIMITS.testosterone_ng_dl.min)
      .max(ANDROGENIC_BALANCE_LIMITS.testosterone_ng_dl.max),
    estradiol_pg_ml: z
      .number()
      .finite()
      .min(ANDROGENIC_BALANCE_LIMITS.estradiol_pg_ml.min)
      .max(ANDROGENIC_BALANCE_LIMITS.estradiol_pg_ml.max),
  })
  .strict();

export type AndrogenicBalanceInput = z.infer<typeof AndrogenicBalanceInputSchema>;

export const AndrogenicBalanceResultSchema = z
  .object({
    dht_ng_dl: z.number().finite(),
    testosterone_ng_dl: z.number().finite(),
    estradiol_pg_ml: z.number().finite(),
    dht_t_ratio_pct: z.number().finite().nonnegative(),
    e2_t_ratio_pct: z.number().finite().nonnegative(),
    dht_t_ratio_pct_display: z.number().finite().nonnegative(),
    e2_t_ratio_pct_display: z.number().finite().nonnegative(),
    unit: z.literal('%'),
    formula_id: z.literal('dht-e2-ratio-percent-v2'),
    constants_id: z.literal('ANDROGENIC_BALANCE_CONSTANTS_V1'),
    limitations: z.array(z.string().max(64)).max(8),
  })
  .strict();

export type AndrogenicBalanceResult = z.infer<typeof AndrogenicBalanceResultSchema>;

export const AndrogenicBalanceDescriptiveResultSchema = AndrogenicBalanceResultSchema.extend({
  clinical_assessment: z.literal('NOT_AVAILABLE'),
  clinical_assessment_reason: z.literal('PENDING_D_C4_D_CLIN'),
  status_classification: z.literal('NOT_AVAILABLE'),
  reference_range: z.null(),
}).strict();

export type AndrogenicBalanceDescriptiveResult = z.infer<typeof AndrogenicBalanceDescriptiveResultSchema>;