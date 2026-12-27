/**
 * SEO legacy-route integrity: every legacy URL is a permanent redirect to a
 * canonical route that is listed in the sitemap; no legacy URL, duplicate or
 * dead /cookie-policy URL remains in the sitemap; /cookie-policy route folder
 * is gone.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import nextConfig from '../../next.config';
import { LEGACY_REDIRECTS, findLegacyRedirect } from '../../shared/lib/legacyRedirects';

const sitemap = readFileSync(resolve(process.cwd(), 'public/sitemap.xml'), 'utf8');
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

describe('legacy redirects table', () => {
    it('contains the cookie-policy redirect to /cookies plus the SmartTools aliases', () => {
        expect(LEGACY_REDIRECTS).toHaveLength(10);
        expect(findLegacyRedirect('/cookie-policy')).toEqual({
            source: '/cookie-policy',
            destination: '/cookies',
        });
        expect(findLegacyRedirect('/COOKIE-POLICY/')?.destination).toBe('/cookies');
        expect(findLegacyRedirect('/macro')?.destination).toBe(
            '/smarttools/nutrition/tool-013-macro-optimizer'
        );
    });

    it('has no redirect chains or loops and no source is another entry destination', () => {
        const sources = new Set(LEGACY_REDIRECTS.map((entry) => entry.source.toLowerCase()));
        for (const entry of LEGACY_REDIRECTS) {
            expect(entry.source.startsWith('/')).toBe(true);
            expect(entry.destination.startsWith('/')).toBe(true);
            expect(sources.has(entry.destination.toLowerCase())).toBe(false);
            expect(findLegacyRedirect(entry.destination)).toBeNull();
        }
    });

    it('next.config persists exactly the shared table as permanent redirects', async () => {
        const redirects = await nextConfig.redirects!();
        expect(redirects).toHaveLength(LEGACY_REDIRECTS.length);
        for (const entry of LEGACY_REDIRECTS) {
            expect(redirects).toContainEqual({
                source: entry.source,
                destination: entry.destination,
                permanent: true,
            });
        }
    });

    it('does not ship the duplicate /cookie-policy route folder', () => {
        expect(existsSync(resolve(process.cwd(), 'app/cookie-policy'))).toBe(false);
        expect(existsSync(resolve(process.cwd(), 'app/cookies/page.tsx'))).toBe(true);
    });
});

describe('sitemap canonical URLs', () => {
    it('never lists a legacy or redirecting URL', () => {
        for (const entry of LEGACY_REDIRECTS) {
            const legacyUrl = `https://mrxsteroid.com${entry.source}`;
            expect(locs).not.toContain(legacyUrl);
        }
        expect(locs).not.toContain('https://mrxsteroid.com/cookie-policy');
    });

    it('lists every redirect destination as a canonical sitemap URL', () => {
        for (const entry of LEGACY_REDIRECTS) {
            expect(locs).toContain(`https://mrxsteroid.com${entry.destination}`);
        }
    });

    it('has no duplicate <loc> entries', () => {
        expect(new Set(locs).size).toBe(locs.length);
    });
});
