import { describe, expect, it } from 'vitest';
import {
  TOOL_058_CAPABILITY,
  TOOL_058_CAPABILITY_ASSESSMENT,
  TOOL_058_CLAIMS,
  TOOL_058_CROSS_TOOL_LINKS,
  TOOL_058_EMPTY_DRAFT,
  TOOL_058_FIELD_CONTRACT,
  TOOL_058_FORMULA_SOURCES,
  TOOL_058_HISTORICAL_BANDS,
  TOOL_058_SOURCES,
  buildAndrogenicBalanceCsv,
  evaluateAndrogenicBalanceDraft,
} from './tool-058-androgenic-balance-calculator-contract';
import {
  AndrogenicBalanceDescriptiveResultSchema,
  AndrogenicBalanceInputSchema,
} from '@/lib/tools/schemas/tool-058-androgenic-balance-calculator';
import { calculateAndrogenicBalance } from '@/lib/tools/engines/tool-058-androgenic-balance-calculator';
import { toDescriptiveResult } from './tool-058-androgenic-balance-calculator-pipeline';

const INPUT = { dht_ng_dl: 60, testosterone_ng_dl: 800, estradiol_pg_ml: 35 };

describe('tool-058 field contract', () => {
  it('declares exactly three always-visible decimal fields with no slider', () => {
    expect(TOOL_058_FIELD_CONTRACT).toHaveLength(3);
    for (const field of TOOL_058_FIELD_CONTRACT) {
      expect(field.type).toBe('decimal');
      expect(field.required).toBe(true);
      expect(field.alwaysVisible).toBe(true);
      expect(field.slider).toBe(false);
      expect(field.sliderReasonKey).toBe('slider_reason_precision');
      expect(field.dependsOn).toEqual([]);
      expect(field.visibilityReason.length).toBeGreaterThan(20);
    }
  });

  it('keeps field bounds identical to the strict schema bounds', () => {
    for (const field of TOOL_058_FIELD_CONTRACT) {
      const schema = AndrogenicBalanceInputSchema.shape[field.key];
      expect(schema.safeParse(field.min).success).toBe(true);
      expect(schema.safeParse(field.max).success).toBe(true);
      expect(schema.safeParse(field.min - 1).success).toBe(false);
      expect(schema.safeParse(field.max + 1).success).toBe(false);
    }
  });

  it('rejects unexpected keys at the schema boundary', () => {
    expect(AndrogenicBalanceInputSchema.safeParse({ ...INPUT, extra: 1 }).success).toBe(false);
    expect(AndrogenicBalanceInputSchema.safeParse({ dht_ng_dl: 60, testosterone_ng_dl: 800 }).success).toBe(false);
  });
});

describe('tool-058 draft evaluation', () => {
  it('starts EMPTY with no value', () => {
    const evaluation = evaluateAndrogenicBalanceDraft(TOOL_058_EMPTY_DRAFT);
    expect(evaluation.state).toBe('EMPTY');
    expect(evaluation.completeCount).toBe(0);
    expect(evaluation.input).toBeNull();
  });

  it('stays PARTIAL until all three values are supplied', () => {
    const evaluation = evaluateAndrogenicBalanceDraft({ ...TOOL_058_EMPTY_DRAFT, dhtNgDl: '60', testosteroneNgDl: '800' });
    expect(evaluation.state).toBe('PARTIAL');
    expect(evaluation.completeCount).toBe(2);
    expect(evaluation.input).toBeNull();
  });

  it('flags a non-decimal string as invalid_number', () => {
    const evaluation = evaluateAndrogenicBalanceDraft({ dhtNgDl: '1e2', testosteroneNgDl: '800', estradiolPgMl: '35' });
    expect(evaluation.state).toBe('INVALID');
    expect(evaluation.issues).toEqual([{ field: 'dhtNgDl', code: 'invalid_number' }]);
  });

  it('flags an out-of-range value with its field', () => {
    const evaluation = evaluateAndrogenicBalanceDraft({ dhtNgDl: '4.9', testosteroneNgDl: '800', estradiolPgMl: '35' });
    expect(evaluation.state).toBe('INVALID');
    expect(evaluation.issues[0]).toEqual({ field: 'dhtNgDl', code: 'out_of_range' });
  });

  it('returns READY with the parsed strict input when complete', () => {
    const evaluation = evaluateAndrogenicBalanceDraft({ dhtNgDl: ' 60 ', testosteroneNgDl: '800', estradiolPgMl: '35' });
    expect(evaluation.state).toBe('READY');
    expect(evaluation.input).toEqual(INPUT);
  });
});

describe('tool-058 safety inventory', () => {
  it('records every historical band as retired and unapproved', () => {
    expect(TOOL_058_HISTORICAL_BANDS).toMatchObject({
      dhtTLowPct: 10,
      dhtTHighPct: 25,
      e2TLowPct: 0.2,
      e2THighPct: 0.6,
      status: 'RETIRED_PENDING_D_CLIN',
    });
  });

  it('suppresses seven claims, each without a source and at E0', () => {
    expect(TOOL_058_CLAIMS).toHaveLength(7);
    for (const claim of TOOL_058_CLAIMS) {
      expect(claim.suppressed).toBe(true);
      expect(claim.status).toBe('PENDING_SPECIALIST_APPROVAL');
      expect(claim.evidenceLevel).toBe('E0');
      expect(claim.source).toBeNull();
      expect(claim.publisher).toBeNull();
      expect(claim.threshold.length).toBeGreaterThan(0);
    }
  });

  it('has no approved clinical source pack and only arithmetic sources', () => {
    expect(TOOL_058_SOURCES).toEqual([]);
    expect(TOOL_058_FORMULA_SOURCES).toHaveLength(2);
    for (const source of TOOL_058_FORMULA_SOURCES) {
      expect(source.evidenceLevel).toBe('E1');
      expect(source.scope).toMatch(/percentage|conversion/i);
    }
  });

  it('offers two manual cross-tool links and no automatic transfer', () => {
    expect(TOOL_058_CROSS_TOOL_LINKS).toHaveLength(2);
    expect(TOOL_058_CROSS_TOOL_LINKS.map((link) => link.targetToolId)).toEqual([
      'mrx.tool.057-free-testosterone-manager',
      'mrx.tool.059-androgen-receptor-optimizer',
    ]);
    expect(TOOL_058_CROSS_TOOL_LINKS.every((link) => link.transfer === 'manual-reentry')).toBe(true);
  });

  it('states capability across seven dimensions with honest NOT_AVAILABLE entries', () => {
    expect(TOOL_058_CAPABILITY_ASSESSMENT).toHaveLength(7);
    expect(TOOL_058_CAPABILITY_ASSESSMENT.filter((part) => part.status === 'NOT_AVAILABLE')).toHaveLength(3);
    expect(TOOL_058_CAPABILITY.can).toContain('DHT/T');
    expect(TOOL_058_CAPABILITY.cannot).toContain('Classify');
    expect(TOOL_058_CAPABILITY.evidence).toBe('E3');
  });
});

describe('tool-058 CSV export', () => {
  it('writes RFC-4180 rows with the descriptive marker and no band', () => {
    const result = toDescriptiveResult(calculateAndrogenicBalance(INPUT));
    const csv = buildAndrogenicBalanceCsv(INPUT, result, '2026-11-28T00:00:00.000Z');
    const rows = csv.trimEnd().split('\r\n');
    expect(rows).toHaveLength(11);
    expect(rows[0]).toBe('tool_id,mrx.tool.058-androgenic-balance-calculator');
    expect(csv).toContain('clinical_assessment,NOT_AVAILABLE');
    expect(csv).toContain('reference_range,NOT_AVAILABLE');
    expect(csv).toContain('dht_t_ratio_pct,7.5');
    expect(csv).toContain('e2_t_ratio_pct,0.44');
    expect(csv.toLowerCase()).not.toMatch(/balanced|androgenic-dominant|estrogenic/);
    expect(csv.endsWith('\r\n')).toBe(true);
  });

  it('keeps the descriptive result schema-valid', () => {
    const result = toDescriptiveResult(calculateAndrogenicBalance(INPUT));
    expect(AndrogenicBalanceDescriptiveResultSchema.safeParse(result).success).toBe(true);
    expect(AndrogenicBalanceDescriptiveResultSchema.safeParse({ ...result, reference_range: { low: 10, high: 25 } }).success).toBe(false);
  });
});