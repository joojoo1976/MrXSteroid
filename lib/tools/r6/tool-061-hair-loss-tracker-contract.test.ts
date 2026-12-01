import { describe, expect, it } from 'vitest';
import {
  TOOL_061_CLAIMS,
  TOOL_061_EMPTY_DRAFT,
  TOOL_061_FIELD_CONTRACT,
  TOOL_061_CAPABILITY,
  TOOL_061_CAPABILITY_ASSESSMENT,
  buildHairLossCsv,
  evaluateHairLossDraft,
  parseNorwoodStage,
  parseWeeklyShedCounts,
  toTool061UiState,
} from './tool-061-hair-loss-tracker-contract';
import { calculateHairLossTracker } from '@/lib/tools/engines/tool-061-hair-loss-tracker';
import { toDescriptiveResult } from './tool-061-hair-loss-tracker-pipeline';

describe('tool-061 contract', () => {
  it('declares one required count list and one optional stage select', () => {
    expect(TOOL_061_FIELD_CONTRACT).toHaveLength(2);
    expect(TOOL_061_FIELD_CONTRACT[0].type).toBe('counts');
    expect(TOOL_061_FIELD_CONTRACT[0].required).toBe(true);
    expect(TOOL_061_FIELD_CONTRACT[1].type).toBe('select');
    expect(TOOL_061_FIELD_CONTRACT[1].required).toBe(false);
  });

  it('parses comma, space, newline and Arabic-comma separators', () => {
    expect(parseWeeklyShedCounts('10, 20, 30').values).toEqual([10, 20, 30]);
    expect(parseWeeklyShedCounts('10 20\n30').values).toEqual([10, 20, 30]);
    expect(parseWeeklyShedCounts('10، 20، 30').values).toEqual([10, 20, 30]);
  });

  it('never silently drops a malformed token', () => {
    expect(parseWeeklyShedCounts('10, abc, 30')).toMatchObject({
      status: 'invalid',
      issue: 'invalid_number',
    });
    expect(parseWeeklyShedCounts('10, -5, 30')).toMatchObject({
      status: 'invalid',
      issue: 'invalid_number',
    });
    expect(parseWeeklyShedCounts('10, 20.5, 30')).toMatchObject({
      status: 'invalid',
      issue: 'invalid_number',
    });
    expect(parseWeeklyShedCounts('10, 501, 30')).toMatchObject({
      status: 'invalid',
      issue: 'out_of_range',
    });
    expect(parseWeeklyShedCounts(Array.from({ length: 13 }, () => '10').join(','))).toMatchObject({
      status: 'invalid',
      issue: 'too_many',
    });
  });

  it('treats fewer than three counts as incomplete, not valid', () => {
    expect(parseWeeklyShedCounts('10, 20')).toMatchObject({
      status: 'incomplete',
      values: [10, 20],
    });
    expect(parseWeeklyShedCounts('')).toEqual({ status: 'empty', values: null, issue: null });
  });

  it('parses stage values and rejects 0, 8 and text', () => {
    expect(parseNorwoodStage('').status).toBe('empty');
    expect(parseNorwoodStage('unknown')).toEqual({ status: 'unknown', value: null, issue: null });
    expect(parseNorwoodStage('4')).toEqual({ status: 'valid', value: 4, issue: null });
    expect(parseNorwoodStage('0').status).toBe('invalid');
    expect(parseNorwoodStage('8').status).toBe('invalid');
    expect(parseNorwoodStage('four').status).toBe('invalid');
  });

  it('evaluates EMPTY, PARTIAL, INVALID and READY', () => {
    expect(evaluateHairLossDraft(TOOL_061_EMPTY_DRAFT).state).toBe('EMPTY');
    expect(evaluateHairLossDraft({ weeklyShedCounts: '', norwoodStage: 'unknown' }).state).toBe('PARTIAL');
    expect(evaluateHairLossDraft({ weeklyShedCounts: '10, 20', norwoodStage: '' }).state).toBe('PARTIAL');
    expect(evaluateHairLossDraft({ weeklyShedCounts: '10, 20, 30', norwoodStage: '8' }).state).toBe('INVALID');
    expect(evaluateHairLossDraft({ weeklyShedCounts: '10, 20, 30', norwoodStage: '' })).toMatchObject({
      state: 'READY',
      completeCount: 1,
      input: { weekly_shed_counts: [10, 20, 30], norwood_stage: null },
    });
    expect(evaluateHairLossDraft({ weeklyShedCounts: '10, 20, 30', norwoodStage: '3' })).toMatchObject({
      state: 'READY',
      completeCount: 2,
      input: { weekly_shed_counts: [10, 20, 30], norwood_stage: 3 },
    });
  });

  it('maps READY plus a missing envelope to DEGRADED only', () => {
    expect(toTool061UiState('READY', true)).toBe('FULL');
    expect(toTool061UiState('READY', false)).toBe('DEGRADED');
    expect(toTool061UiState('PARTIAL', false)).toBe('PARTIAL');
  });

  it('suppresses ten clinical claims at E0 with no source', () => {
    expect(TOOL_061_CLAIMS).toHaveLength(10);
    for (const claim of TOOL_061_CLAIMS) {
      expect(claim.suppressed).toBe(true);
      expect(claim.evidenceLevel).toBe('E0');
      expect(claim.source).toBeNull();
      expect(claim.publisher).toBeNull();
    }
  });

  it('states that diagnosis, bands, prediction, DHT and doses are outside scope', () => {
    for (const phrase of ['Diagnose', 'predict', 'DHT', 'dose', 'reference range']) {
      expect(TOOL_061_CAPABILITY.cannot).toContain(phrase);
    }
    expect(TOOL_061_CAPABILITY_ASSESSMENT.find((item) => item.dimension === 'adaptive')?.status).toBe('NOT_AVAILABLE');
    expect(TOOL_061_CAPABILITY_ASSESSMENT.find((item) => item.dimension === 'ml')?.status).toBe('NOT_AVAILABLE');
  });

  it('exports only entered values, arithmetic and unavailability reasons', () => {
    const input = { weekly_shed_counts: [30, 40, 50], norwood_stage: null };
    const result = toDescriptiveResult(calculateHairLossTracker(input));
    const csv = buildHairLossCsv(input, result, '2026-11-29T00:00:00.000Z');
    expect(csv).toContain('calculated_at,2026-11-29T00:00:00.000Z');
    expect(csv).toContain('average_weekly_shed,40');
    expect(csv).toContain('self_reported_norwood_stage,NOT_REPORTED');
    expect(csv).toContain('trend_interpretation,NOT_AVAILABLE');
    expect(csv).toContain('stage_interpretation,NOT_AVAILABLE');
    expect(csv).toContain('clinical_assessment,NOT_AVAILABLE');
    expect(csv).toContain('dht_analysis,NOT_AVAILABLE');
    expect(csv).toContain('reference_range,NOT_AVAILABLE');
    expect(csv).not.toContain('trend_band');
    expect(csv).not.toContain('stage_band');
    expect(csv).not.toContain('dose');
    expect(csv).not.toContain('prediction');
  });
});
