import { describe, expect, it } from 'vitest';
import {
  TOOL_057_EVIDENCE,
  TOOL_057_EVIDENCE_GROUPS,
  TOOL_057_EVIDENCE_REVIEWED_AT,
  TOOL_057_EVIDENCE_VERSION,
} from './evidence';
import { calculateFreeTestosterone } from '@/lib/tools/engines/tool-057-free-testosterone-manager';
import { uniqueSources } from '@/lib/tools/evidence/universal-evidence';

describe('Tool 057 free-testosterone engine', () => {
  it('applies the Vermeulen equation correctly', () => {
    // Known test case: T=500 ng/dL, SHBG=30 nmol/L, Alb=4.3 g/dL
    const result = calculateFreeTestosterone({
      total_test_ng_dl: 500,
      shbg_nmol_l: 30,
      albumin_g_dl: 4.3,
    });
    // Calculation check:
    // T_nmol = 500 * (10/288.42) = 17.335
    // Alb_gl = 4.3 * 10 = 43
    // BC = 0.5217 * 43 + 1 = 23.4331
    // ... free_t_pct ≈ 2%
    expect(result.total_test_nmol_l).toBeCloseTo(17.3358, 3);
    expect(result.free_t_pct_display).toBeGreaterThan(1.5);
    expect(result.free_t_pct_display).toBeLessThan(2.5);
    expect(result.formula_id).toBe('vermeulen-albumin-binding');
  });

  it('throws on out-of-domain inputs', () => {
    expect(() =>
      calculateFreeTestosterone({
        total_test_ng_dl: 5, // below min 10
        shbg_nmol_l: 30,
        albumin_g_dl: 4.3,
      }),
    ).toThrow(/total_test_ng_dl/);
  });
});

describe('Tool 057 evidence pack', () => {
  it('is a claim-level E3 pack with a reproducible command', () => {
    expect(TOOL_057_EVIDENCE.verification.evidenceLevel).toBe('E3');
    expect(TOOL_057_EVIDENCE.claimLevelCitations).toBe(true);
    expect(TOOL_057_EVIDENCE.verification.reproducibleCommand).toContain('vitest run');
    expect(TOOL_057_EVIDENCE.version).toBe(TOOL_057_EVIDENCE_VERSION);
    expect(TOOL_057_EVIDENCE.reviewedAt).toBe(TOOL_057_EVIDENCE_REVIEWED_AT);
  });

  it('resolves every active claim to at least one listed source', () => {
    const activeClaims = TOOL_057_EVIDENCE.claims.filter(c => !c.suppressed);
    expect(activeClaims.length).toBeGreaterThan(0);
    const sourceIds = new Set(TOOL_057_EVIDENCE.sources.map((source) => source.id));
    for (const claim of activeClaims) {
      expect(claim.sourceIds.length).toBeGreaterThan(0);
      for (const id of claim.sourceIds) expect(sourceIds.has(id)).toBe(true);
    }
  });

  it('marks historical band claims as suppressed', () => {
    const suppressed = TOOL_057_EVIDENCE.claims.filter(c => c.suppressed);
    expect(suppressed.length).toBeGreaterThan(0);
    for (const claim of suppressed) {
      expect(claim.status).toBe('PENDING_SPECIALIST_APPROVAL');
      expect(claim.confidence).toBe('None');
    }
  });

  it('uses only https source links with tier A or B', () => {
    for (const source of TOOL_057_EVIDENCE.sources) {
      expect(source.url.startsWith('https://')).toBe(true);
      expect(['A', 'B']).toContain(source.tier);
    }
  });

  it('groups every claim exactly once', () => {
    const grouped = TOOL_057_EVIDENCE_GROUPS.flatMap((group) => group.claims);
    expect(grouped).toHaveLength(TOOL_057_EVIDENCE.claims.length);
    expect(new Set(grouped.map((claim) => claim.id)).size).toBe(TOOL_057_EVIDENCE.claims.length);
  });

  it('includes required safety and limitation markers', () => {
    const safety = TOOL_057_EVIDENCE.safety.map(s => s.en).join(' ');
    const limitations = TOOL_057_EVIDENCE.limitations.map(l => l.en).join(' ');
    expect(safety).toMatch(/qualified physician/i);
    expect(limitations).toMatch(/equilibrium dialysis/i);
    expect(limitations).toMatch(/albumin binding capacity/i);
  });
});
