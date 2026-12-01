import { describe, expect, it } from 'vitest';
import { FreeTestosteroneInputSchema } from '@/lib/tools/schemas/tool-057-free-testosterone-manager';
import {
  TOOL_057_CAPABILITY,
  TOOL_057_CAPABILITY_ASSESSMENT,
  TOOL_057_CLAIMS,
  TOOL_057_CROSS_TOOL_LINKS,
  TOOL_057_DEBOUNCE_MS,
  TOOL_057_EMPTY_DRAFT,
  TOOL_057_FIELD_CONTRACT,
  TOOL_057_FORMULA_SOURCES,
  TOOL_057_HISTORICAL_BANDS,
  TOOL_057_SOURCES,
  buildFreeTestosteroneCsv,
  evaluateFreeTestosteroneDraft,
} from './tool-057-free-testosterone-manager-contract';
import { toDescriptiveResult } from './tool-057-free-testosterone-manager-pipeline';
import { calculateFreeTestosterone } from '@/lib/tools/engines/tool-057-free-testosterone-manager';

const VALID = { totalTestNgDl: '500', shbgNmolL: '30', albuminGDl: '4.2' };

describe('tool-057 field and draft contract', () => {
  it('declares exactly three always-visible decimal fields with no slider and no dependency', () => {
    expect(TOOL_057_FIELD_CONTRACT).toHaveLength(3);
    expect(TOOL_057_FIELD_CONTRACT.map((field) => field.fieldId)).toEqual([
      'totalTestNgDl',
      'shbgNmolL',
      'albuminGDl',
    ]);
    for (const field of TOOL_057_FIELD_CONTRACT) {
      expect(field.required).toBe(true);
      expect(field.type).toBe('decimal');
      expect(field.slider).toBe(false);
      expect(field.sliderReasonKey).toBe('slider_reason_precision');
      expect(field.dependsOn).toEqual([]);
      expect(field.alwaysVisible).toBe(true);
      expect(field.min).toBeLessThan(field.max);
      expect(field.unit.length).toBeGreaterThan(0);
    }
    expect(new Set(TOOL_057_FIELD_CONTRACT.map((field) => field.key)).size).toBe(3);
  });

  it('starts from an empty draft and never prefills a laboratory value', () => {
    expect(TOOL_057_EMPTY_DRAFT).toEqual({ totalTestNgDl: '', shbgNmolL: '', albuminGDl: '' });
    const evaluation = evaluateFreeTestosteroneDraft(TOOL_057_EMPTY_DRAFT);
    expect(evaluation.state).toBe('EMPTY');
    expect(evaluation.input).toBeNull();
    expect(evaluation.completeCount).toBe(0);
  });

  it('treats whitespace as unanswered, not as zero', () => {
    const evaluation = evaluateFreeTestosteroneDraft({ ...TOOL_057_EMPTY_DRAFT, shbgNmolL: '   ' });
    expect(evaluation.state).toBe('EMPTY');
    expect(evaluation.input).toBeNull();
  });

  it('reports PARTIAL for one or two completed values and never yields an input', () => {
    const one = evaluateFreeTestosteroneDraft({ ...TOOL_057_EMPTY_DRAFT, totalTestNgDl: '500' });
    expect(one.state).toBe('PARTIAL');
    expect(one.completeCount).toBe(1);
    expect(one.input).toBeNull();
    const two = evaluateFreeTestosteroneDraft({ ...TOOL_057_EMPTY_DRAFT, ...VALID, albuminGDl: '' });
    expect(two.state).toBe('PARTIAL');
    expect(two.completeCount).toBe(2);
    expect(two.input).toBeNull();
  });

  it('rejects a non-numeric entry, including a comma decimal and scientific notation', () => {
    for (const bad of ['abc', '4,2', '1e3', '--5', '4.2.1']) {
      const evaluation = evaluateFreeTestosteroneDraft({ ...VALID, albuminGDl: bad });
      expect(evaluation.state).toBe('INVALID');
      expect(evaluation.issues[0]).toEqual({ field: 'albuminGDl', code: 'invalid_number' });
    }
  });

  it('rejects zero, negatives and values outside the declared bounds', () => {
    expect(evaluateFreeTestosteroneDraft({ ...VALID, totalTestNgDl: '0' }).issues[0]?.code).toBe(
      'out_of_range',
    );
    expect(evaluateFreeTestosteroneDraft({ ...VALID, totalTestNgDl: '-1' }).issues[0]?.code).toBe(
      'out_of_range',
    );
    expect(evaluateFreeTestosteroneDraft({ ...VALID, totalTestNgDl: '9.9' }).state).toBe('INVALID');
    expect(evaluateFreeTestosteroneDraft({ ...VALID, totalTestNgDl: '3000.1' }).state).toBe('INVALID');
    expect(evaluateFreeTestosteroneDraft({ ...VALID, shbgNmolL: '4.9' }).state).toBe('INVALID');
    expect(evaluateFreeTestosteroneDraft({ ...VALID, albuminGDl: '6.1' }).state).toBe('INVALID');
  });

  it('accepts the declared bounds inclusively and returns canonical numbers', () => {
    const low = evaluateFreeTestosteroneDraft({
      totalTestNgDl: '10',
      shbgNmolL: '5',
      albuminGDl: '3',
    });
    expect(low.state).toBe('READY');
    expect(low.input).toEqual({ total_test_ng_dl: 10, shbg_nmol_l: 5, albumin_g_dl: 3 });
    const high = evaluateFreeTestosteroneDraft({
      totalTestNgDl: '3000',
      shbgNmolL: '200',
      albuminGDl: '6',
    });
    expect(high.state).toBe('READY');
    expect(high.input).toEqual({ total_test_ng_dl: 3000, shbg_nmol_l: 200, albumin_g_dl: 6 });
  });

  it('keeps the strict input schema intolerant of unknown keys and numeric strings', () => {
    expect(
      FreeTestosteroneInputSchema.safeParse({
        total_test_ng_dl: 500,
        shbg_nmol_l: 30,
        albumin_g_dl: 4.2,
      }).success,
    ).toBe(true);
    expect(
      FreeTestosteroneInputSchema.safeParse({
        total_test_ng_dl: 500,
        shbg_nmol_l: 30,
        albumin_g_dl: 4.2,
        free_t_pg_ml: 112.4,
      }).success,
    ).toBe(false);
    expect(
      FreeTestosteroneInputSchema.safeParse({
        total_test_ng_dl: '500',
        shbg_nmol_l: 30,
        albumin_g_dl: 4.2,
      }).success,
    ).toBe(false);
  });

  it('uses a 120 ms settle gate', () => {
    expect(TOOL_057_DEBOUNCE_MS).toBe(120);
  });
});

describe('tool-057 claim inventory', () => {
  it('keeps every historical clinical claim suppressed and pending', () => {
    expect(TOOL_057_CLAIMS.length).toBe(8);
    for (const claim of TOOL_057_CLAIMS) {
      expect(claim.suppressed).toBe(true);
      expect(claim.status).toBe('PENDING_SPECIALIST_APPROVAL');
      expect(claim.source).toBeNull();
      expect(claim.publisher).toBeNull();
      expect(claim.reviewedOn).toBeNull();
      expect(claim.evidenceLevel).toBe('E0');
    }
    expect(TOOL_057_CLAIMS.map((claim) => claim.id)).toContain('CLAIM-REFERENCE-RANGE');
  });

  it('records the retired thresholds once, for audit only', () => {
    expect(TOOL_057_HISTORICAL_BANDS.lowFreeFractionPct).toBe(1.5);
    expect(TOOL_057_HISTORICAL_BANDS.highFreeFractionPct).toBe(2.5);
    expect(TOOL_057_HISTORICAL_BANDS.lowShbgNmolL).toBe(20);
    expect(TOOL_057_HISTORICAL_BANDS.highShbgNmolL).toBe(55);
    expect(TOOL_057_HISTORICAL_BANDS.referenceRangePgMl).toEqual({ low: 15, high: 50 });
  });
});

describe('tool-057 sources, cross-tool and capability contract', () => {
  it('has no approved source pack and marks both equation references PENDING_D_C4', () => {
    expect(TOOL_057_SOURCES).toEqual([]);
    expect(TOOL_057_FORMULA_SOURCES).toHaveLength(2);
    for (const source of TOOL_057_FORMULA_SOURCES) {
      expect(source.status).toBe('PENDING_D_C4');
      expect(source.verification).toBe('BIBLIOGRAPHIC_REFERENCE_NOT_INDEPENDENTLY_VERIFIED');
      expect(source.url).toBeNull();
      expect(source.title.length).toBeGreaterThan(0);
    }
    expect(new Set(TOOL_057_FORMULA_SOURCES.map((source) => source.id)).size).toBe(2);
  });

  it('links only by manual re-entry, with freshness and stale rules', () => {
    expect(TOOL_057_CROSS_TOOL_LINKS.length).toBe(2);
    for (const link of TOOL_057_CROSS_TOOL_LINKS) {
      expect(link.transfer).toBe('manual-reentry');
      expect(link.freshnessRule.length).toBeGreaterThan(0);
      expect(link.staleAction.length).toBeGreaterThan(0);
      expect(link.mappedFields.length).toBeGreaterThan(0);
      expect(link.sourceToolId).toBe('mrx.tool.057-free-testosterone-manager');
    }
    expect(TOOL_057_CROSS_TOOL_LINKS.map((link) => link.targetToolId)).toEqual([
      'tool-058-androgenic-balance-calculator',
      'tool-015-shbg-modulator',
    ]);
  });

  it('states all seven capability parts and rates all seven dimensions', () => {
    const parts = [
      TOOL_057_CAPABILITY.can,
      TOOL_057_CAPABILITY.cannot,
      TOOL_057_CAPABILITY.sources,
      TOOL_057_CAPABILITY.why,
      TOOL_057_CAPABILITY.cost,
      TOOL_057_CAPABILITY.stop,
      TOOL_057_CAPABILITY.restore,
    ];
    expect(parts).toHaveLength(7);
    for (const part of parts) expect(part.length).toBeGreaterThan(20);
    expect(TOOL_057_CAPABILITY.evidence).toBe('E3');
    expect(TOOL_057_CAPABILITY_ASSESSMENT.map((item) => item.dimension)).toEqual([
      'math',
      'dynamic',
      'cross_tool',
      'adaptive',
      'explainable',
      'ml',
      'community',
    ]);
    for (const item of TOOL_057_CAPABILITY_ASSESSMENT) {
      expect(['SUPPORTED', 'MANUAL_ONLY', 'NOT_AVAILABLE']).toContain(item.status);
      expect(item.note.length).toBeGreaterThan(10);
    }
  });
});

describe('tool-057 CSV export', () => {
  const input = { total_test_ng_dl: 500, shbg_nmol_l: 30, albumin_g_dl: 4.2 };
  const result = toDescriptiveResult(calculateFreeTestosterone(input));
  const csv = buildFreeTestosteroneCsv(input, result, '2026-11-27T10:00:00.000Z');

  it('is RFC 4180 with CRLF line endings and canonical keys', () => {
    expect(csv.endsWith('\r\n')).toBe(true);
    expect(csv).not.toMatch(/[^\r]\n/);
    expect(csv).toContain('total_test_ng_dl,500\r\n');
    expect(csv).toContain('free_t_pg_ml,112.4\r\n');
    expect(csv).toContain('free_t_pct,2.25\r\n');
    expect(csv).toContain('formula_id,vermeulen-albumin-binding\r\n');
    expect(csv).toContain('constants_id,FREE_T_CONSTANTS_V1\r\n');
    expect(csv).toContain('clinical_assessment,NOT_AVAILABLE\r\n');
    expect(csv).toContain('reference_range,NOT_AVAILABLE\r\n');
  });

  it('exports no band, warning, confidence or interpretation', () => {
    for (const forbidden of ['band', 'warning', 'confidence', 'low', 'normal', 'high']) {
      expect(csv.toLowerCase()).not.toContain(forbidden);
    }
    expect(csv.split('\r\n').filter(Boolean)).toHaveLength(13);
  });

  it('quotes a value that would otherwise break the CSV grammar', () => {
    const crafted = buildFreeTestosteroneCsv(input, result, '2026-11-27,10:00 "x"');
    expect(crafted).toContain('calculated_at,"2026-11-27,10:00 ""x"""\r\n');
  });
});
