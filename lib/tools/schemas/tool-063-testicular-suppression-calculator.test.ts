import { describe, expect, it } from 'vitest';
import {
  SuppressionDescriptiveResultSchema,
  SuppressionInputSchema,
  SuppressionOutputSchema,
  SuppressionResultSchema,
} from './tool-063-testicular-suppression-calculator';
import { calculateSuppressionTimeline } from '../engines/tool-063-testicular-suppression-calculator';
import { toDescriptiveResult } from '../r6/tool-063-testicular-suppression-calculator-pipeline';

const valid = { weeks_on_cycle: 12, reported_suppression_label: 'not_set' as const };

describe('tool-063 strict schemas', () => {
  it('accepts a valid integer week and label', () => {
    expect(SuppressionInputSchema.safeParse(valid).success).toBe(true);
  });

  it('rejects a missing label instead of defaulting a personal result', () => {
    expect(SuppressionInputSchema.safeParse({ weeks_on_cycle: 12 }).success).toBe(false);
  });

  it('rejects unknown keys and the retired age field', () => {
    expect(SuppressionInputSchema.safeParse({ ...valid, age: 28 }).success).toBe(false);
    expect(SuppressionInputSchema.safeParse({ ...valid, percent: 40 }).success).toBe(false);
  });

  it('accepts the inclusive boundaries 0 and 104', () => {
    expect(SuppressionInputSchema.safeParse({ ...valid, weeks_on_cycle: 0 }).success).toBe(true);
    expect(SuppressionInputSchema.safeParse({ ...valid, weeks_on_cycle: 104 }).success).toBe(true);
  });

  it('rejects negative, fractional and above-maximum weeks', () => {
    expect(SuppressionInputSchema.safeParse({ ...valid, weeks_on_cycle: -1 }).success).toBe(false);
    expect(SuppressionInputSchema.safeParse({ ...valid, weeks_on_cycle: 12.5 }).success).toBe(false);
    expect(SuppressionInputSchema.safeParse({ ...valid, weeks_on_cycle: 105 }).success).toBe(false);
  });

  it('rejects an unknown label', () => {
    expect(SuppressionInputSchema.safeParse({ ...valid, reported_suppression_label: 'extreme' }).success).toBe(false);
  });

  it('validates the arithmetic result shape', () => {
    const result = calculateSuppressionTimeline(valid);
    expect(SuppressionResultSchema.safeParse(result).success).toBe(true);
    expect(SuppressionResultSchema.safeParse({ ...result, cycle_months: -1 }).success).toBe(false);
  });

  it('requires every unavailable clinical field to be null or NOT_AVAILABLE', () => {
    const descriptive = toDescriptiveResult(calculateSuppressionTimeline(valid));
    expect(SuppressionDescriptiveResultSchema.safeParse(descriptive).success).toBe(true);
    expect(descriptive.suppression_depth_pct).toBeNull();
    expect(descriptive.recovery_months).toBeNull();
    expect(descriptive.reference_range).toBeNull();
    expect(descriptive.clinical_assessment).toBe('NOT_AVAILABLE');
    expect(descriptive.claims_suppressed).toBe(14);
  });

  it('rejects a fabricated suppression percentage instead of null', () => {
    const descriptive = toDescriptiveResult(calculateSuppressionTimeline(valid));
    expect(
      SuppressionDescriptiveResultSchema.safeParse({ ...descriptive, suppression_depth_pct: 40 }).success,
    ).toBe(false);
  });

  it('rejects a non-null reference range or confidence', () => {
    const descriptive = toDescriptiveResult(calculateSuppressionTimeline(valid));
    expect(SuppressionDescriptiveResultSchema.safeParse({ ...descriptive, reference_range: '1-6 months' }).success).toBe(false);
    const output = {
      toolId: 'mrx.tool.063-testicular-suppression-calculator',
      toolSlug: 'tool-063-testicular-suppression-calculator',
      calculatedAt: '2026-11-29T00:00:00.000Z',
      locale: 'en',
      unitSystem: 'metric',
      accessTier: 'free',
      snapshotType: 'draft',
      result: descriptive,
      provenance: {
        source: 'manual',
        recordedAt: '2026-11-29T00:00:00.000Z',
        timezone: 'UTC',
        unit: 'weeks',
        originalUnit: 'weeks',
        measurementMethod: 'Descriptive arithmetic only.',
        confidence: null,
        dataQuality: 'not_assessed',
      },
      keyFindings: [{ code: 'W', labelAr: 'أ', labelEn: 'W', value: '12', severity: 'info' }],
      seoLinks: {
        prevTool: { titleAr: 'أ', titleEn: 'A', slug: 'tool-062-prostate-health-manager' },
        nextTool: { titleAr: 'ب', titleEn: 'B', slug: 'tool-064-sperm-production-optimizer' },
      },
    };
    expect(SuppressionOutputSchema.safeParse(output).success).toBe(true);
    expect(
      SuppressionOutputSchema.safeParse({
        ...output,
        provenance: { ...output.provenance, confidence: 0.9 },
      }).success,
    ).toBe(false);
  });
});
