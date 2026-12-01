/**
 * Tool #059 — strict input/output schemas. No z.any(), no defaults.
 */
import { z } from 'zod';

export const ReceptorContextInputSchema = z
  .object({
    training_days_per_week: z.number().finite().min(0).max(7),
    sleep_hours: z.number().finite().min(0).max(14),
    weeks_since_last_break: z.number().finite().min(0).max(104),
    current_cycle_week: z.number().finite().min(0).max(52),
  })
  .strict();

export type ReceptorContextInput = z.infer<typeof ReceptorContextInputSchema>;

export const ReceptorContextResultSchema = z
  .object({
    training_days_per_week: z.number().finite().min(0).max(7),
    sleep_hours: z.number().finite().min(0).max(14),
    weeks_since_last_break: z.number().finite().min(0).max(104),
    current_cycle_week: z.number().finite().min(0).max(52),
    sleep_debt_hours_per_week: z.number().finite().min(0).max(98),
    formula_id: z.literal('context-descriptive-v1'),
    constants_id: z.literal('sleep-reference-7h'),
    claims_suppressed: z.literal(7),
  })
  .strict();

export type ReceptorContextResult = z.infer<typeof ReceptorContextResultSchema>;

export const ReceptorContextDescriptiveResultSchema = ReceptorContextResultSchema.extend({
  receptor_activity: z.literal('NOT_AVAILABLE'),
  receptor_activity_reason: z.literal('UNMEASURABLE_RECEPTOR_SENSITIVITY'),
  clinical_assessment: z.literal('NOT_AVAILABLE'),
  clinical_assessment_reason: z.literal('PENDING_D_C4_D_CLIN'),
  reference_range: z.null(),
}).strict();

export type ReceptorContextDescriptiveResult = z.infer<typeof ReceptorContextDescriptiveResultSchema>;
