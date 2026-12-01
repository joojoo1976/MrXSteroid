/**
 * Tool #060 — strict input/result schemas. No loose fields, no defaults.
 */
import { z } from 'zod';

export const AssayComparabilitySchema = z.enum(['same_lab_same_assay', 'different_or_unknown']);
export type AssayComparability = z.infer<typeof AssayComparabilitySchema>;

export const DhtRatioInputSchema = z
  .object({
    testosterone_ng_dl: z.number().finite().min(1).max(5000),
    dht_ng_dl: z.number().finite().min(1).max(1000),
    assay_comparability: AssayComparabilitySchema,
  })
  .strict();

export type DhtRatioInput = z.infer<typeof DhtRatioInputSchema>;

export const DhtRatioResultSchema = z
  .object({
    testosterone_ng_dl: z.number().finite().min(1).max(5000),
    dht_ng_dl: z.number().finite().min(1).max(1000),
    assay_comparability: z.enum(['same_lab_same_assay', 'different_or_unknown']),
    dht_testosterone_ratio_pct: z.number().finite().min(0.02).max(100000),
    comparability_status: z.enum(['ESTABLISHED', 'NOT_ESTABLISHED']),
    ratio_definition: z.literal('measured-dht-over-testosterone-v1'),
    formula_id: z.literal('ratio-arithmetic-v1'),
    constants_id: z.literal('percent-scale-100'),
    claims_suppressed: z.literal(9),
  })
  .strict();

export type DhtRatioResult = z.infer<typeof DhtRatioResultSchema>;

export const DhtRatioDescriptiveResultSchema = DhtRatioResultSchema.extend({
  conversion_fraction: z.literal('NOT_AVAILABLE'),
  conversion_reason: z.literal('NO_VALIDATED_IN_VIVO_CONVERSION_MODEL'),
  clinical_assessment: z.literal('NOT_AVAILABLE'),
  clinical_assessment_reason: z.literal('PENDING_D_C4_D_CLIN'),
  reference_range: z.null(),
}).strict();

export type DhtRatioDescriptiveResult = z.infer<typeof DhtRatioDescriptiveResultSchema>;
