import { describe, expect, it } from 'vitest';
import {
  TOOL_056_EVIDENCE,
  TOOL_056_EVIDENCE_GROUPS,
  TOOL_056_EVIDENCE_REVIEWED_AT,
  TOOL_056_EVIDENCE_VERSION,
} from './evidence';
import { calculateMiniPctTimeline } from '@/lib/tools/engines/tool-056-mini-pct-calculator';
import { uniqueSources } from '@/lib/tools/evidence/universal-evidence';

describe('Tool 056 mini-pct engine', () => {
  it('adds days correctly using UTC arithmetic', () => {
    const result = calculateMiniPctTimeline({
      last_dose_date: '2024-01-01',
      stated_interval_days: 14,
      stated_duration_days: 28,
    });
    expect(result.interval_end_date).toBe('2024-01-15');
    expect(result.duration_end_date).toBe('2024-02-12');
    expect(result.total_days).toBe(42);
  });

  it('handles leap years correctly', () => {
    const result = calculateMiniPctTimeline({
      last_dose_date: '2024-02-20',
      stated_interval_days: 10,
      stated_duration_days: 10,
    });
    expect(result.interval_end_date).toBe('2024-03-01'); // 2024 is a leap year (Feb 29 exists)
    expect(result.duration_end_date).toBe('2024-03-11');
  });

  it('throws on invalid date format', () => {
    expect(() =>
      calculateMiniPctTimeline({
        last_dose_date: '01-01-2024',
        stated_interval_days: 14,
        stated_duration_days: 28,
      }),
    ).toThrow(/YYYY-MM-DD/);
  });

  it('throws on non-existent date', () => {
    expect(() =>
      calculateMiniPctTimeline({
        last_dose_date: '2024-02-30',
        stated_interval_days: 14,
        stated_duration_days: 28,
      }),
    ).toThrow(/not a real calendar date/);
  });
});

describe('Tool 056 evidence pack', () => {
  it('is a claim-level E3 pack with a reproducible command', () => {
    expect(TOOL_056_EVIDENCE.verification.evidenceLevel).toBe('E3');
    expect(TOOL_056_EVIDENCE.claimLevelCitations).toBe(true);
    expect(TOOL_056_EVIDENCE.verification.reproducibleCommand).toContain('vitest run');
    expect(TOOL_056_EVIDENCE.verification.browserVerified).toBe(false);
    expect(TOOL_056_EVIDENCE.version).toBe(TOOL_056_EVIDENCE_VERSION);
    expect(TOOL_056_EVIDENCE.reviewedAt).toBe(TOOL_056_EVIDENCE_REVIEWED_AT);
  });

  it('resolves active claims to at least one listed source', () => {
    const activeClaims = TOOL_056_EVIDENCE.claims.filter(c => !c.suppressed);
    expect(activeClaims.length).toBeGreaterThan(0);
    const sourceIds = new Set(TOOL_056_EVIDENCE.sources.map((source) => source.id));
    for (const claim of activeClaims) {
      expect(claim.sourceIds.length).toBeGreaterThan(0);
      for (const id of claim.sourceIds) expect(sourceIds.has(id)).toBe(true);
    }
  });

  it('marks historical claims as suppressed and pending approval', () => {
    const suppressed = TOOL_056_EVIDENCE.claims.filter(c => c.suppressed);
    expect(suppressed.length).toBeGreaterThan(0);
    for (const claim of suppressed) {
      expect(claim.status).toBe('PENDING_SPECIALIST_APPROVAL');
      expect(claim.confidence).toBe('None');
      expect(claim.sourceIds).toHaveLength(0);
    }
  });

  it('uses only https source links with tier A or B', () => {
    for (const source of TOOL_056_EVIDENCE.sources) {
      expect(source.url.startsWith('https://')).toBe(true);
      expect(['A', 'B']).toContain(source.tier);
    }
  });

  it('groups every claim exactly once', () => {
    const grouped = TOOL_056_EVIDENCE_GROUPS.flatMap((group) => group.claims);
    expect(grouped).toHaveLength(TOOL_056_EVIDENCE.claims.length);
    expect(new Set(grouped.map((claim) => claim.id)).size).toBe(TOOL_056_EVIDENCE.claims.length);
  });

  it('includes required safety and limitation markers', () => {
    const safety = TOOL_056_EVIDENCE.safety.map(s => s.en).join(' ');
    const limitations = TOOL_056_EVIDENCE.limitations.map(l => l.en).join(' ');
    expect(safety).toMatch(/medical supervision/i);
    expect(limitations).toMatch(/physiological variability/i);
    expect(limitations).toMatch(/timezone transitions/i);
  });
});
