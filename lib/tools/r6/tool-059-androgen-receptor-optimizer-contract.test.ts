import { describe, expect, it } from 'vitest';
import {
  TOOL_059_CLAIMS,
  TOOL_059_EMPTY_DRAFT,
  TOOL_059_FIELD_CONTRACT,
  TOOL_059_CAPABILITY,
  buildReceptorContextCsv,
  evaluateReceptorDraft,
} from './tool-059-androgen-receptor-optimizer-contract';
import { describeReceptorContext } from '@/lib/tools/engines/tool-059-androgen-receptor-optimizer';
import { toDescriptiveResult } from './tool-059-androgen-receptor-optimizer-pipeline';

const full = { trainingDays: '4', sleepHours: '8', weeksSinceBreak: '10', cycleWeek: '0' };

describe('tool-059 contract', () => {
  it('declares four always-visible number fields with no slider', () => {
    expect(TOOL_059_FIELD_CONTRACT).toHaveLength(4);
    for (const field of TOOL_059_FIELD_CONTRACT) {
      expect(field.slider).toBe(false);
      expect(field.required).toBe(true);
      expect(field.alwaysVisible).toBe(true);
    }
  });

  it('evaluates empty, partial, invalid and ready', () => {
    expect(evaluateReceptorDraft(TOOL_059_EMPTY_DRAFT).state).toBe('EMPTY');
    expect(evaluateReceptorDraft({ ...full, sleepHours: '' }).state).toBe('PARTIAL');
    expect(evaluateReceptorDraft({ ...full, sleepHours: '20' }).state).toBe('INVALID');
    expect(evaluateReceptorDraft({ ...full, cycleWeek: 'abc' }).state).toBe('INVALID');
    const ready = evaluateReceptorDraft(full);
    expect(ready.state).toBe('READY');
    expect(ready.input?.sleep_hours).toBe(8);
  });

  it('suppresses seven receptor claims at E0 with no source', () => {
    expect(TOOL_059_CLAIMS).toHaveLength(7);
    for (const claim of TOOL_059_CLAIMS) {
      expect(claim.suppressed).toBe(true);
      expect(claim.evidenceLevel).toBe('E0');
      expect(claim.source).toBeNull();
    }
  });

  it('states that receptor scoring and dose advice are outside scope', () => {
    expect(TOOL_059_CAPABILITY.cannot).toContain('predict androgen-receptor activity');
    expect(TOOL_059_CAPABILITY.cannot).toContain('doses');
  });

  it('exports only entered values and the arithmetic description', () => {
    const result = toDescriptiveResult(describeReceptorContext({ training_days_per_week: 4, sleep_hours: 6, weeks_since_last_break: 10, current_cycle_week: 0 }));
    const csv = buildReceptorContextCsv({ training_days_per_week: 4, sleep_hours: 6, weeks_since_last_break: 10, current_cycle_week: 0 }, result, '2026-11-28T00:00:00.000Z');
    expect(csv).toContain('sleep_debt_hours_per_week,7');
    expect(csv).toContain('receptor_activity,NOT_AVAILABLE');
    expect(csv).not.toContain('score');
    expect(csv).not.toContain('band');
  });
});
