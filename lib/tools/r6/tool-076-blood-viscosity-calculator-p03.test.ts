import { describe, expect, it, vi } from 'vitest';

// P-03: an engine that returns a malformed descriptive result must be stopped
// by result-schema validation before any ToolOutput envelope is constructed.
vi.mock('@/lib/tools/engines/tool-076-blood-viscosity-calculator', () => ({
  describeBloodRheology: () => ({ record_id: 'tampered', estimated_viscosity_cp: 4.2 }),
}));

import { calculateBloodViscosityOutput } from './tool-076-blood-viscosity-calculator-pipeline';

const options = {
  calculatedAt: '2026-12-03T10:00:00.000Z',
  recordedAt: '2026-12-03T10:00:00.000Z',
  locale: 'en' as const,
  unitSystem: 'metric' as const,
  snapshotType: 'draft' as const,
  timezone: 'UTC',
};

describe('Tool 076 P-03 result-schema enforcement', () => {
  it('rejects a malformed engine result before the envelope', () => {
    const run = calculateBloodViscosityOutput({ hematocrit_pct: 44 }, options);
    expect(run.ok).toBe(false);
    if (run.ok) return;
    expect(run.error).toBeTruthy();
    expect(String((run.error as { name?: string }).name)).toBe('ZodError');
    expect(run).not.toHaveProperty('output');
  });
});
