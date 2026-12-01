import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = process.cwd();
const read = (path: string) => readFileSync(join(root, path), 'utf8');

describe('tool-059 runtime negative coverage', () => {
  it('engine contains no score, band or recommendation output', () => {
    const source = read('lib/tools/engines/tool-059-androgen-receptor-optimizer.ts');
    expect(source).not.toMatch(/score\s*[:=]/);
    expect(source).not.toMatch(/recommendations\s*[:=]/);
    expect(source).not.toMatch(/band\s*[:=]/);
  });

  it('component never persists, saves or commits a snapshot', () => {
    const source = read('components/tools/tool-059-androgen-receptor-optimizer.tsx');
    expect(source).not.toMatch(/localStorage|saveDraft|commitDashboardSnapshot|fetch\(/);
  });

  it('pipeline and adapter never fabricate confidence or a reference range', () => {
    const pipeline = read('lib/tools/r6/tool-059-androgen-receptor-optimizer-pipeline.ts');
    const adapter = read('lib/tools/adapters/tool-059-androgen-receptor-optimizer.ts');
    expect(pipeline).toContain('confidence: null');
    expect(pipeline).toContain('reference_range: null');
    expect(adapter).not.toMatch(/0\.8|0\.7|deriveDataQuality/);
  });

  it('no fixed or fabricated timestamp appears in the surface', () => {
    const component = read('components/tools/tool-059-androgen-receptor-optimizer.tsx');
    expect(component).not.toContain('1970-01-01');
    expect(component).not.toContain('946684800');
  });

  it('no dose, cycle protocol or supplement recommendation string is emitted', () => {
    const source = read('lib/tools/r6/tool-059-androgen-receptor-optimizer-contract.ts');
    expect(source).not.toMatch(/mg\/week|mg per week|dose_|cycle_protocol/i);
  });
});
