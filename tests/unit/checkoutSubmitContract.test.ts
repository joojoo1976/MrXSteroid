import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const HOOKS_DIR = join(__dirname, '..', '..', 'features', 'checkout', 'hooks');

describe('checkout submit forwarding contract', () => {
    it('forwards lines and bookLanguage into useCheckoutSubmit', () => {
        const source = readFileSync(join(HOOKS_DIR, 'useCheckout.ts'), 'utf8');
        const start = source.indexOf('useCheckoutSubmit({');
        expect(start).toBeGreaterThan(-1);
        const end = source.indexOf('});', start);
        const callArgs = source.slice(start, end);

        expect(callArgs).toMatch(/\blines\b/);
        expect(callArgs).toMatch(/\bbookLanguage\b/);
    });

    it('keeps lines and bookLanguage required on the submit options contract', () => {
        const source = readFileSync(join(HOOKS_DIR, 'useCheckoutSubmit.ts'), 'utf8');

        expect(source).not.toMatch(/\blines\?:\s*CartLinePayload\[\]/);
        expect(source).not.toMatch(/\bbookLanguage\?:\s*'ar'\s*\|\s*'en'/);
        expect(source).toMatch(/\blines:\s*CartLinePayload\[\]\s*\|\s*undefined;/);
        expect(source).toMatch(/\bbookLanguage:\s*'ar'\s*\|\s*'en'\s*\|\s*undefined;/);
    });
});
