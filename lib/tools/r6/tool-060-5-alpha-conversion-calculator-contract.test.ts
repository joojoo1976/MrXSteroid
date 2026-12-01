import { describe, expect, it } from 'vitest';
import {
  TOOL_060_CLAIMS,
  TOOL_060_EMPTY_DRAFT,
  TOOL_060_FIELD_CONTRACT,
  TOOL_060_CAPABILITY,
  buildDhtRatioCsv,
  evaluateDhtRatioDraft,
} from './tool-060-5-alpha-conversion-calculator-contract';
import { calculateDhtRatio } from '@/lib/tools/engines/tool-060-5-alpha-conversion-calculator';
import { toDescriptiveResult } from './tool-060-5-alpha-conversion-calculator-pipeline';

const full = { testosterone: '800', dht: '80', assayComparability: 'same_lab_same_assay' };

describe('tool-060 contract', () => {
  it('declares two measured number fields and one assay declaration', () => {
    expect(TOOL_060_FIELD_CONTRACT).toHaveLength(3);
    expect(TOOL_060_FIELD_CONTRACT.filter((field) => field.type === 'decimal')).toHaveLength(2);
    expect(TOOL_060_FIELD_CONTRACT.filter((field) => field.type === 'select')).toHaveLength(1);
    for (const field of TOOL_060_FIELD_CONTRACT) expect(field.required).toBe(true);
  });

  it('evaluates empty, partial, invalid and ready', () => {
    expect(evaluateDhtRatioDraft(TOOL_060_EMPTY_DRAFT).state).toBe('EMPTY');
    expect(evaluateDhtRatioDraft({ ...full, dht: '' }).state).toBe('PARTIAL');
    expect(evaluateDhtRatioDraft({ ...full, dht: '0' }).state).toBe('INVALID');
    expect(evaluateDhtRatioDraft({ ...full, testosterone: 'abc' }).state).toBe('INVALID');
    expect(evaluateDhtRatioDraft({ ...full, assayComparability: 'other' }).state).toBe('INVALID');
    const ready = evaluateDhtRatioDraft(full);
    expect(ready.state).toBe('READY');
    expect(ready.input?.dht_ng_dl).toBe(80);
  });

  it('suppresses nine conversion claims at E0 with no source', () => {
    expect(TOOL_060_CLAIMS).toHaveLength(9);
    for (const claim of TOOL_060_CLAIMS) {
      expect(claim.suppressed).toBe(true);
      expect(claim.evidenceLevel).toBe('E0');
      expect(claim.source).toBeNull();
    }
  });

  it('states that conversion and dose advice are outside scope', () => {
    expect(TOOL_060_CAPABILITY.cannot).toContain('in-vivo 5-alpha conversion');
    expect(TOOL_060_CAPABILITY.cannot).toContain('doses');
  });

  it('exports only measured values, ratio and unavailability reasons', () => {
    const input = { testosterone_ng_dl: 800, dht_ng_dl: 80, assay_comparability: 'same_lab_same_assay' as const };
    const result = toDescriptiveResult(calculateDhtRatio(input));
    const csv = buildDhtRatioCsv(input, result, '2026-11-29T00:00:00.000Z');
    expect(csv).toContain('dht_testosterone_ratio_pct,10');
    expect(csv).toContain('conversion_fraction,NOT_AVAILABLE');
    expect(csv).not.toContain('dht_estimate');
    expect(csv).not.toContain('suppression_pct');
    expect(csv).not.toContain('band');
  });
});
