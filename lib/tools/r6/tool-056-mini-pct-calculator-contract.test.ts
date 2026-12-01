import { describe, expect, it } from 'vitest';
import {
  TOOL_056_CAPABILITY,
  TOOL_056_CAPABILITY_ASSESSMENT,
  TOOL_056_CLAIMS,
  TOOL_056_CROSS_TOOL_LINKS,
  TOOL_056_DEBOUNCE_MS,
  TOOL_056_FIELD_CONTRACT,
  TOOL_056_LIMITS,
  TOOL_056_SOURCES,
  buildMiniPctCsv,
  claimForWarning,
  evaluateMiniPctDraft,
  mirrorMiniPctTimeline,
  type Tool056Draft,
} from './tool-056-mini-pct-calculator-contract';
import {
  HISTORICAL_MINI_PCT_PROTOCOL,
  calculateMiniPctTimeline,
} from '@/lib/tools/engines/tool-056-mini-pct-calculator';
import {
  MiniPctDescriptiveResultSchema,
  MiniPctInputSchema,
  MiniPctResultSchema,
  isRealCalendarDate,
} from '@/lib/tools/schemas/tool-056-mini-pct-calculator';

const draft = (patch: Partial<Tool056Draft> = {}): Tool056Draft => ({
  lastDoseDate: '',
  statedIntervalDays: '',
  statedDurationDays: '',
  ...patch,
});

const full = (patch: Partial<Tool056Draft> = {}) =>
  draft({
    lastDoseDate: '2026-01-01',
    statedIntervalDays: '28',
    statedDurationDays: '28',
    ...patch,
  });

const INPUT = {
  last_dose_date: '2026-01-01',
  stated_interval_days: 28,
  stated_duration_days: 28,
};

describe('tool-056 field contract', () => {
  it('declares the three fields with units, ranges, labels and no forced slider', () => {
    expect(TOOL_056_FIELD_CONTRACT.map((field) => field.fieldId)).toEqual([
      'lastDoseDate',
      'statedIntervalDays',
      'statedDurationDays',
    ]);
    for (const field of TOOL_056_FIELD_CONTRACT) {
      expect(field.required).toBe(true);
      expect(field.unit.length).toBeGreaterThan(0);
      expect(field.labelKey.length).toBeGreaterThan(0);
      expect(field.helpKey.length).toBeGreaterThan(0);
      expect(field.example.length).toBeGreaterThan(0);
      expect(field.slider).toBe(false);
      expect(field.sliderReasonKey).toBeTruthy();
      expect(field.dependsOn).toEqual([]);
      expect(field.alwaysVisible).toBe(true);
    }
  });

  it('uses the same day bounds as the schema', () => {
    expect(TOOL_056_LIMITS.intervalDaysMin).toBe(1);
    expect(TOOL_056_LIMITS.intervalDaysMax).toBe(365);
    expect(TOOL_056_LIMITS.durationDaysMin).toBe(1);
    expect(TOOL_056_LIMITS.durationDaysMax).toBe(365);
    expect(TOOL_056_LIMITS.totalDaysMax).toBe(730);
    expect(TOOL_056_LIMITS.unit).toBe('days');
  });

  it('uses the Tool 039 120 ms debounce window', () => {
    expect(TOOL_056_DEBOUNCE_MS).toBe(120);
  });
});

describe('tool-056 draft state machine', () => {
  it('starts EMPTY with no engine input', () => {
    const evaluation = evaluateMiniPctDraft(draft());
    expect(evaluation.state).toBe('EMPTY');
    expect(evaluation.input).toBeNull();
    expect(evaluation.completeCount).toBe(0);
  });

  it('stays PARTIAL while one value is missing', () => {
    const evaluation = evaluateMiniPctDraft(
      draft({ lastDoseDate: '2026-01-01', statedIntervalDays: '28' }),
    );
    expect(evaluation.state).toBe('PARTIAL');
    expect(evaluation.completeCount).toBe(2);
    expect(evaluation.input).toBeNull();
  });

  it('stays PARTIAL with only one complete value', () => {
    const evaluation = evaluateMiniPctDraft(draft({ lastDoseDate: '2026-01-01' }));
    expect(evaluation.state).toBe('PARTIAL');
    expect(evaluation.completeCount).toBe(1);
    expect(evaluation.input).toBeNull();
  });

  it('never coerces a blank field to zero', () => {
    const evaluation = evaluateMiniPctDraft(draft({ statedIntervalDays: '28' }));
    expect(evaluation.state).toBe('PARTIAL');
    expect(evaluation.input).toBeNull();
    expect(evaluation.completeCount).toBe(1);
  });

  it('becomes READY only when all three values are valid', () => {
    const evaluation = evaluateMiniPctDraft(full());
    expect(evaluation.state).toBe('READY');
    expect(evaluation.input).toEqual(INPUT);
  });

  it('rejects an impossible date', () => {
    const evaluation = evaluateMiniPctDraft(full({ lastDoseDate: '2026-02-30' }));
    expect(evaluation.state).toBe('INVALID');
    expect(evaluation.issues).toContainEqual({
      field: 'lastDoseDate',
      code: 'invalid_date',
    });
  });

  it('rejects the wrong date shape', () => {
    const evaluation = evaluateMiniPctDraft(full({ lastDoseDate: '24/11/2026' }));
    expect(evaluation.state).toBe('INVALID');
    expect(evaluation.input).toBeNull();
  });

  it('rejects a fractional day count', () => {
    const evaluation = evaluateMiniPctDraft(full({ statedIntervalDays: '3.5' }));
    expect(evaluation.state).toBe('INVALID');
    expect(evaluation.issues).toContainEqual({
      field: 'statedIntervalDays',
      code: 'not_integer',
    });
  });

  it('rejects a non-numeric day count', () => {
    const evaluation = evaluateMiniPctDraft(full({ statedDurationDays: 'abc' }));
    expect(evaluation.state).toBe('INVALID');
    expect(evaluation.issues).toContainEqual({
      field: 'statedDurationDays',
      code: 'invalid_number',
    });
  });

  it('rejects a zero and an out-of-range day count', () => {
    expect(evaluateMiniPctDraft(full({ statedIntervalDays: '0' })).issues).toContainEqual({
      field: 'statedIntervalDays',
      code: 'out_of_range',
    });
    expect(evaluateMiniPctDraft(full({ statedDurationDays: '366' })).issues).toContainEqual({
      field: 'statedDurationDays',
      code: 'out_of_range',
    });
  });
});

describe('tool-056 schemas', () => {
  it('accepts a real calendar date and rejects impossible ones', () => {
    expect(isRealCalendarDate('2026-01-01')).toBe(true);
    expect(isRealCalendarDate('2024-02-29')).toBe(true);
    expect(isRealCalendarDate('2026-02-29')).toBe(false);
    expect(isRealCalendarDate('2026-02-30')).toBe(false);
    expect(isRealCalendarDate('2026-13-01')).toBe(false);
    expect(isRealCalendarDate('2026-00-10')).toBe(false);
    expect(isRealCalendarDate('24/11/2026')).toBe(false);
  });

  it('rejects unknown keys, fractions and out-of-range values', () => {
    expect(MiniPctInputSchema.safeParse({ ...INPUT, compound_class: '19nor' }).success).toBe(false);
    expect(MiniPctInputSchema.safeParse({ ...INPUT, stated_interval_days: 1.5 }).success).toBe(false);
    expect(MiniPctInputSchema.safeParse({ ...INPUT, stated_interval_days: 0 }).success).toBe(false);
    expect(MiniPctInputSchema.safeParse({ ...INPUT, stated_duration_days: 366 }).success).toBe(false);
  });

  it('rejects a full result with unknown washout or band fields', () => {
    const engine = calculateMiniPctTimeline(INPUT);
    expect(MiniPctResultSchema.safeParse({ ...engine, washout_days: 28 }).success).toBe(false);
    expect(MiniPctResultSchema.safeParse({ ...engine, band: 'window-open' }).success).toBe(false);
  });

  it('keeps the descriptive result strict and free of protocol fields', () => {
    const engine = calculateMiniPctTimeline(INPUT);
    const descriptive = {
      ...engine,
      unit: 'days',
      clinical_assessment: 'NOT_AVAILABLE',
      clinical_assessment_reason: 'PENDING_D_C4_D_CLIN',
    };
    expect(MiniPctDescriptiveResultSchema.safeParse(descriptive).success).toBe(true);
    expect(
      MiniPctDescriptiveResultSchema.safeParse({ ...descriptive, pct_duration_days: 28 }).success,
    ).toBe(false);
    expect(
      MiniPctDescriptiveResultSchema.safeParse({ ...descriptive, warnings: [] }).success,
    ).toBe(false);
  });
});

describe('tool-056 claim inventory', () => {
  it('keeps every historical washout, duration, band and warning claim suppressed', () => {
    expect(TOOL_056_CLAIMS.length).toBeGreaterThanOrEqual(8);
    for (const claim of TOOL_056_CLAIMS) {
      expect(claim.source).toBeNull();
      expect(claim.publisher).toBeNull();
      expect(claim.reviewedOn).toBeNull();
      expect(claim.evidenceLevel).toBe('E0');
      expect(claim.status).toBe('PENDING_SPECIALIST_APPROVAL');
      expect(claim.suppressed).toBe(true);
    }
  });

  it('keeps the historical washout and duration values out of the active result', () => {
    expect(HISTORICAL_MINI_PCT_PROTOCOL.washoutDays['19nor']).toBe(21);
    expect(HISTORICAL_MINI_PCT_PROTOCOL.washoutDays.aromatizing).toBe(14);
    expect(HISTORICAL_MINI_PCT_PROTOCOL.washoutDays.oral).toBe(7);
    expect(HISTORICAL_MINI_PCT_PROTOCOL.baseDurationDays).toBe(28);
    const result = calculateMiniPctTimeline(INPUT) as unknown as Record<string, unknown>;
    for (const key of ['washout_days', 'pct_duration_days', 'start_in_days', 'band', 'warnings']) {
      expect(result).not.toHaveProperty(key);
    }
  });

  it('maps legacy warning codes to pending claims without rendering them', () => {
    expect(claimForWarning('long_cycle_extended_washout')?.id).toBe('CLAIM-LONG-CYCLE-EXTENSION');
    expect(claimForWarning('educational_not_a_prescription')?.id).toBe(
      'CLAIM-WARNING-SUPERVISION',
    );
    expect(claimForWarning('unknown_code')).toBeNull();
  });

  it('has no approved sources and no protocol reference range', () => {
    expect(TOOL_056_SOURCES).toEqual([]);
  });
});

describe('tool-056 cross-tool and capability contract', () => {
  it('links to Tool 032 by manual re-entry only', () => {
    expect(TOOL_056_CROSS_TOOL_LINKS).toHaveLength(1);
    const link = TOOL_056_CROSS_TOOL_LINKS[0];
    expect(link.targetToolId).toBe('tool-032-advanced-pct-planner');
    expect(link.transfer).toBe('manual-reentry');
    expect(link.mappedFields[0].targetField).toBe('cycle_end_date');
    expect(link.freshnessRule).toContain('same last-dose date');
  });

  it('declares the seven capability parts and seven dimensions', () => {
    expect(Object.keys(TOOL_056_CAPABILITY)).toEqual([
      'can',
      'cannot',
      'sources',
      'why',
      'cost',
      'stop',
      'restore',
      'evidence',
    ]);
    expect(TOOL_056_CAPABILITY.evidence).toBe('E3');
    expect(TOOL_056_CAPABILITY_ASSESSMENT.map((item) => item.dimension)).toEqual([
      'math',
      'dynamic',
      'cross_tool',
      'adaptive',
      'explainable',
      'ml',
      'community',
    ]);
    expect(TOOL_056_CAPABILITY_ASSESSMENT.filter((item) => item.status === 'SUPPORTED')).toHaveLength(3);
  });
});

describe('tool-056 descriptive mirror and CSV', () => {
  it('mirrors the engine dates exactly', () => {
    const engine = calculateMiniPctTimeline(INPUT);
    expect(mirrorMiniPctTimeline(INPUT)).toEqual({
      intervalEndDate: engine.interval_end_date,
      durationEndDate: engine.duration_end_date,
      totalDays: engine.total_days,
    });
  });

  it('exports RFC 4180 CRLF rows with localized headings and no protocol fields', () => {
    const csv = buildMiniPctCsv(
      INPUT,
      mirrorMiniPctTimeline(INPUT),
      '2026-11-25T04:30:00.000Z',
      {
        lastDoseDate: 'last_dose_date',
        statedInterval: 'stated_interval_days',
        statedDuration: 'stated_duration_days',
        intervalEnd: 'interval_end_date',
        durationEnd: 'duration_end_date',
        totalDays: 'total_days',
        clinical: 'clinical_assessment',
        notAvailable: 'NOT_AVAILABLE',
      },
    );
    expect(csv).toContain('\r\n');
    expect(csv).toContain('last_dose_date,2026-01-01');
    expect(csv).toContain('interval_end_date,2026-01-29');
    expect(csv).toContain('duration_end_date,2026-02-26');
    expect(csv).toContain('total_days,56');
    expect(csv).toContain('clinical_assessment,NOT_AVAILABLE');
    expect(csv).not.toContain('washout');
    expect(csv).not.toContain('band');
    expect(csv).not.toContain('start_in_days');
  });

  it('quotes a heading that contains a comma', () => {
    const csv = buildMiniPctCsv(INPUT, mirrorMiniPctTimeline(INPUT), '2026-11-25T04:30:00.000Z', {
      lastDoseDate: 'Last dose, date',
      statedInterval: 'a',
      statedDuration: 'b',
      intervalEnd: 'c',
      durationEnd: 'd',
      totalDays: 'e',
      clinical: 'f',
      notAvailable: 'g',
    });
    expect(csv).toContain('"Last dose, date",2026-01-01');
  });
});
