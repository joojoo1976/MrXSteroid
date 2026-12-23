import { describe, expect, it } from 'vitest';
import {
  TOOL_074_EVIDENCE,
  TOOL_074_EVIDENCE_GROUPS,
  TOOL_074_EVIDENCE_REVIEWED_AT,
  TOOL_074_EVIDENCE_VERSION,
} from './evidence';
import {
  categorizeBloodPressure,
  trackBloodPressure,
} from '@/lib/tools/engines/tool-074-blood-pressure-tracker';
import { uniqueSources } from '@/lib/tools/evidence/universal-evidence';

describe('Tool 074 blood-pressure engine', () => {
  it('applies the AHA/ACC band boundaries exactly', () => {
    expect(categorizeBloodPressure(119, 79)).toBe('normal');
    expect(categorizeBloodPressure(120, 79)).toBe('elevated');
    expect(categorizeBloodPressure(129, 79)).toBe('elevated');
    expect(categorizeBloodPressure(130, 79)).toBe('stage-1-hypertension');
    expect(categorizeBloodPressure(119, 80)).toBe('stage-1-hypertension');
    expect(categorizeBloodPressure(139, 89)).toBe('stage-1-hypertension');
    expect(categorizeBloodPressure(140, 89)).toBe('stage-2-hypertension');
    expect(categorizeBloodPressure(129, 90)).toBe('stage-2-hypertension');
    expect(categorizeBloodPressure(180, 120)).toBe('stage-2-hypertension');
    expect(categorizeBloodPressure(181, 100)).toBe('severe-range');
    expect(categorizeBloodPressure(120, 121)).toBe('severe-range');
  });

  it('computes MAP and pulse pressure as arithmetic summaries without diagnosis', () => {
    const result = trackBloodPressure({ systolic_mmhg: 120, diastolic_mmhg: 80 });
    expect(result.category).toBe('stage-1-hypertension');
    expect(result.mean_arterial_pressure).toBe(93.3);
    expect(result.pulse_pressure).toBe(40);
    expect(result.follow_up_needed).toBe(false);
  });

  it('flags only the severe range for urgent follow-up', () => {
    const severe = trackBloodPressure({ systolic_mmhg: 190, diastolic_mmhg: 125 });
    expect(severe.category).toBe('severe-range');
    expect(severe.follow_up_needed).toBe(true);
    const stage2 = trackBloodPressure({ systolic_mmhg: 180, diastolic_mmhg: 120 });
    expect(stage2.category).toBe('stage-2-hypertension');
    expect(stage2.follow_up_needed).toBe(false);
  });
});

describe('Tool 074 evidence pack', () => {
  it('is a claim-level E3 pack with a reproducible command', () => {
    expect(TOOL_074_EVIDENCE.verification.evidenceLevel).toBe('E3');
    expect(TOOL_074_EVIDENCE.claimLevelCitations).toBe(true);
    expect(TOOL_074_EVIDENCE.verification.reproducibleCommand).toContain('vitest run');
    expect(TOOL_074_EVIDENCE.verification.browserVerified).toBe(false);
    expect(TOOL_074_EVIDENCE.version).toBe(TOOL_074_EVIDENCE_VERSION);
    expect(TOOL_074_EVIDENCE.reviewedAt).toBe(TOOL_074_EVIDENCE_REVIEWED_AT);
  });

  it('resolves every claim to at least one listed source', () => {
    expect(TOOL_074_EVIDENCE.claims).toHaveLength(6);
    expect(TOOL_074_EVIDENCE.sources).toHaveLength(5);
    expect(uniqueSources(TOOL_074_EVIDENCE.sources)).toHaveLength(5);
    const sourceIds = new Set(TOOL_074_EVIDENCE.sources.map((source) => source.id));
    for (const claim of TOOL_074_EVIDENCE.claims) {
      expect(claim.sourceIds.length).toBeGreaterThan(0);
      for (const id of claim.sourceIds) expect(sourceIds.has(id)).toBe(true);
      expect(claim.suppressed).not.toBe(true);
    }
  });

  it('uses only https source links with tier A or B', () => {
    for (const source of TOOL_074_EVIDENCE.sources) {
      expect(source.url.startsWith('https://')).toBe(true);
      expect(['A', 'B']).toContain(source.tier);
    }
  });

  it('groups every claim exactly once', () => {
    const grouped = TOOL_074_EVIDENCE_GROUPS.flatMap((group) => group.claims);
    expect(grouped).toHaveLength(TOOL_074_EVIDENCE.claims.length);
    expect(new Set(grouped.map((claim) => claim.id)).size).toBe(TOOL_074_EVIDENCE.claims.length);
  });

  it('keeps the safety boundary and cites the 2025 guideline as primary', () => {
    const text = [
      ...TOOL_074_EVIDENCE.safety.map((item) => item.en),
      ...TOOL_074_EVIDENCE.limitations.map((item) => item.en),
    ].join(' ');
    expect(text).toMatch(/not medical advice/i);
    expect(text).toMatch(/2025 AHA\/ACC guideline is the primary citation/i);
    expect(text).not.toMatch(/still pending/i);
  });
});
