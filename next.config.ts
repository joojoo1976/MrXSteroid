import type { NextConfig } from 'next';
import { LEGACY_REDIRECTS } from './shared/lib/legacyRedirects';

const nextConfig: NextConfig = {
    reactStrictMode: true,
    poweredByHeader: false,
    // Allow build to pass despite ESLint warnings (warnings are not errors)
    eslint: {
        ignoreDuringBuilds: true,
    },
    // Required for Docker multi-stage production builds (Dockerfile runner stage).
    // Set DOCKER_BUILD=1 in your docker-compose.yml build args to enable.
    output: process.env.DOCKER_BUILD === '1' ? 'standalone' : undefined,
    // SmartTools SPEC §1.4 — legacy top-level calculator URLs → 301/308 (permanent)
    // to the canonical hierarchical SmartTools routes. Active tools are NOT
    // touched: these sources existed only as convenience aliases. The same table
    // is applied by middleware.ts for locale-prefixed (/ar, /en) requests.
    async redirects() {
        return LEGACY_REDIRECTS.map(({ source, destination }) => ({
            source,
            destination,
            permanent: true,
        }));
    },
    async headers() {
        return [
            {
                source: '/api/:path*',
                headers: [
                    { key: 'X-Content-Type-Options', value: 'nosniff' },
                    { key: 'X-Frame-Options', value: 'DENY' },
                    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
                    { key: 'Cache-Control', value: 'no-store' },
                ],
            },
        ];
    },
};

export default nextConfig;
