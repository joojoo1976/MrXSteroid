import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = process.cwd();
const read = (path: string) => readFileSync(join(root, path), 'utf8');

describe('tool-060 runtime negative coverage', () => {
  it('engine contains no conversion factor, estimate, suppression or band', () => {
    const source = read('lib/tools/engines/tool-060-5-alpha-conversion-calculator.ts');
    expect(source).not.toMatch(/BASELINE_FACTOR|inhibitor|suppression_pct|dht_estimate|band\s*:/i);
    expect(source).not.toMatch(/0\.1|0\.05|0\.03|0\.01/);
  });

  it('component never persists, saves, fetches or builds AI context', () => {
    const source = read('components/tools/tool-060-5-alpha-conversion-calculator.tsx');
    expect(source).not.toMatch(/localStorage|saveDraft|commitDashboardSnapshot|buildAiContext|fetch\(/);
  });

  it('pipeline and adapter never fabricate confidence or a reference range', () => {
    const pipeline = read('lib/tools/r6/tool-060-5-alpha-conversion-calculator-pipeline.ts');
    const adapter = read('lib/tools/adapters/tool-060-5-alpha-conversion-calculator.ts');
    expect(pipeline).toContain('confidence: null');
    expect(pipeline).toContain('reference_range: null');
    expect(adapter).not.toMatch(/0\.8|0\.7|deriveDataQuality|referenceRange/);
  });

  it('no fixed or fabricated timestamp appears in the surface', () => {
    const component = read('components/tools/tool-060-5-alpha-conversion-calculator.tsx');
    expect(component).not.toContain('1970-01-01');
    expect(component).not.toContain('946684800');
  });

  it('no dose string is emitted by the surface copy', () => {
    const i18n = read('i18n/tool-060-5-alpha-conversion-calculator.json');
    expect(i18n).not.toMatch(/\b\d+\s*mg\b/i);
    expect(i18n).not.toMatch(/mg\/day/i);
  });

  it('schemas contain no z.any or passthrough escape hatch', () => {
    const schema = read('lib/tools/schemas/tool-060-5-alpha-conversion-calculator.ts');
    expect(schema).not.toMatch(/z\.any\(|\.passthrough\(/);
    expect(schema).toContain('.strict()');
  });
});
