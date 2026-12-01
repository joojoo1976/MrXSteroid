import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const read = (relative: string) => readFileSync(resolve(process.cwd(), relative), 'utf8');
const ENGINE = 'lib/tools/engines/tool-058-androgenic-balance-calculator.ts';
const SCHEMA = 'lib/tools/schemas/tool-058-androgenic-balance-calculator.ts';
const PIPELINE = 'lib/tools/r6/tool-058-androgenic-balance-calculator-pipeline.ts';

describe('tool-058 runtime negative coverage', () => {
  it('never uses an untyped schema escape hatch', () => {
    for (const file of [SCHEMA, PIPELINE]) {
      expect(read(file), file).not.toMatch(/z\.any\(|z\.unknown\(|\.passthrough\(/);
    }
  });

  it('never persists, saves a draft or contacts a dashboard', () => {
    for (const file of ['components/tools/tool-058-androgenic-balance-calculator.tsx', PIPELINE, ENGINE]) {
      const source = read(file);
      expect(source, file).not.toMatch(/localStorage|sessionStorage|commitDashboardSnapshot|saveDraft|loadDraft|indexedDB/);
    }
  });

  it('never invents a timestamp, confidence or reference range in the computation path', () => {
    const source = read(PIPELINE) + read(ENGINE);
    expect(source).not.toMatch(/1970-01-01|confidence:\s*0\.|referenceRange|low:\s*10|high:\s*25/);
  });

  it('keeps the engine free of clinical band identifiers', () => {
    const source = read(ENGINE).toLowerCase();
    for (const word of ['dht-low', 'androgenic-dominant', 'low-e2-context', 'e2-dominant']) {
      expect(source, word).not.toContain(word);
    }
    expect(source).not.toMatch(/\bbalanced\b/);
  });

  it('emits the explicit clinical NOT_AVAILABLE marker only in the descriptive layer', () => {
    expect(read(PIPELINE)).toContain("clinical_assessment: 'NOT_AVAILABLE'");
    expect(read(PIPELINE)).toContain("reference_range: null");
    expect(read(SCHEMA)).toContain("clinical_assessment: z.literal('NOT_AVAILABLE')");
  });
});