import { describe, expect, it } from 'vitest';
import {
  TOOL_058_EVIDENCE,
  TOOL_058_EVIDENCE_GROUPS,
  TOOL_058_EVIDENCE_REVIEWED_AT,
  TOOL_058_EVIDENCE_VERSION,
} from './evidence';
import { calculateAndrogenicBalance } from '@/lib/tools/engines/tool-058-androgenic-balance-calculator';

describe('Tool 058 androgenic-balance engine', () => {
  it('computes DHT/T and E2/T ratios correctly', () => {
    const result = calculateAndrogenicBalance({
      testosterone_ng_dl: 800,
      dht_ng_dl: 80,
      estradiol_pg_ml: 40,
    });
    // DHT/T: 80 / 800 * 100 = 10%
    // E2/T: (40 * 0.1) / 800 * 100 = 4 / 800 * 100 = 0.5%
    expect(result.dht_t_ratio_pct_display).toBe(10);
    expect(result.e2_t_ratio_pct_display).toBe(0.5);
    expect(result.unit).toBe('%');
  });

  it('throws on out-of-domain inputs', () => {
    expect(() =>
      calculateAndrogenicBalance({
        testosterone_ng_dl: 10, // below min 50
        dht_ng_dl: 80,
        estradiol_pg_ml: 40,
      }),
    ).toThrow(/testosterone_ng_dl/);
  });
});

describe('Tool 058 evidence pack', () => {
  it('is a claim-level E3 pack with a reproducible command', () => {
    expect(TOOL_058_EVIDENCE.verification.evidenceLevel).toBe('E3');
    expect(TOOL_058_EVIDENCE.claimLevelCitations).toBe(true);
    expect(TOOL_058_EVIDENCE.verification.reproducibleCommand).toContain('vitest run');
    expect(TOOL_058_EVIDENCE.version).toBe(TOOL_058_EVIDENCE_VERSION);
    expect(TOOL_058_EVIDENCE.reviewedAt).toBe(TOOL_058_EVIDENCE_REVIEWED_AT);
  });

  it('resolves active claims to at least one listed source', () => {
    const activeClaims = TOOL_058_EVIDENCE.claims.filter(c => !c.suppressed);
    expect(activeClaims.length).toBeGreaterThan(0);
    const sourceIds = new Set(TOOL_058_EVIDENCE.sources.map((source) => source.id));
    for (const claim of activeClaims) {
      expect(claim.sourceIds.length).toBeGreaterThan(0);
      for (const id of claim.sourceIds) expect(sourceIds.has(id)).toBe(true);
    }
  });

  it('marks historical claims as suppressed', () => {
    const suppressed = TOOL_058_EVIDENCE.claims.filter(c => c.suppressed);
    expect(suppressed.length).toBeGreaterThan(0);
    for (const claim of suppressed) {
      expect(claim.status).toBe('PENDING_SPECIALIST_APPROVAL');
      expect(claim.confidence).toBe('None');
    }
  });

  it('uses only https source links with tier A or B', () => {
    for (const source of TOOL_058_EVIDENCE.sources) {
      expect(source.url.startsWith('https://')).toBe(true);
      expect(['A', 'B']).toContain(source.tier);
    }
  });

  it('groups every claim exactly once', () => {
    const grouped = TOOL_058_EVIDENCE_GROUPS.flatMap((group) => group.claims);
    expect(grouped).toHaveLength(TOOL_058_EVIDENCE.claims.length);
    expect(new Set(grouped.map((claim) => claim.id)).size).toBe(TOOL_058_EVIDENCE.claims.length);
  });

  it('includes required safety and limitation markers', () => {
    const safety = TOOL_058_EVIDENCE.safety.map(s => s.en).join(' ');
    const limitations = TOOL_058_EVIDENCE.limitations.map(l => l.en).join(' ');
    expect(safety).toMatch(/endocrinologist/i);
    expect(limitations).toMatch(/receptor sensitivity/i);
  });
});
