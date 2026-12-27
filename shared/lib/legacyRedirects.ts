/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  LEGACY REDIRECTS — single source of truth
 * ═══════════════════════════════════════════════════════════════════════════
 *
 *  Legacy top-level calculator URLs existed before SmartTools moved to the
 *  hierarchical `/smarttools/<category>/<slug>` routes. `next.config.ts` sends
 *  them to the canonical route with a permanent (308) redirect, and the locale
 *  middleware applies the SAME table to `/ar/*` and `/en/*` requests because
 *  Next runs `redirects()` before `middleware()` only for unprefixed paths:
 *  an `/ar/macro` request would otherwise be rewritten to `/macro` and render
 *  the legacy page without ever hitting the redirect.
 *
 *  Every destination must be a canonical route that is NOT itself a source
 *  (no redirect chains, no loops). The sitemap must list these destinations,
 *  never the legacy sources.
 */
export interface LegacyRedirect {
    /** Legacy path, always leading-slash, canonical casing. */
    source: string;
    /** Canonical destination path, always leading-slash. */
    destination: string;
}

export const LEGACY_REDIRECTS: readonly LegacyRedirect[] = [
    { source: '/macro', destination: '/smarttools/nutrition/tool-013-macro-optimizer' },
    { source: '/bodyfat', destination: '/smarttools/body-composition/tool-011-progress-tracker' },
    { source: '/injection', destination: '/smarttools/injection-formulation/tool-009-injection-site-rotator' },
    { source: '/halflife', destination: '/smarttools/pharmacokinetics/tool-016-half-life-calculator' },
    { source: '/lab', destination: '/smarttools/medical-monitoring/tool-024-bloodwork-interpreter' },
    { source: '/genetic', destination: '/smarttools/training-recovery/tool-020-genetic-potential' },
    { source: '/cycle', destination: '/smarttools/cycle-management/tool-010-compound-stack-builder' },
    { source: '/master-calculator', destination: '/smarttools/cycle-management/tool-010-compound-stack-builder' },
    { source: '/TransformationTimeline', destination: '/smarttools/body-composition/tool-011-progress-tracker' },
    // Canonical cookie policy page is /cookies (lib/legacy-routes.ts).
    { source: '/cookie-policy', destination: '/cookies' },
];

function normalize(path: string): string {
    const trimmed = path.trim();
    if (trimmed.length > 1 && trimmed.endsWith('/')) return trimmed.slice(0, -1);
    return trimmed;
}

/** Find the redirect for a legacy path (case-insensitive, trailing slash tolerant). */
export function findLegacyRedirect(path: string): LegacyRedirect | null {
    if (!path) return null;
    const normalized = normalize(path).toLowerCase();
    return (
        LEGACY_REDIRECTS.find((entry) => entry.source.toLowerCase() === normalized) ?? null
    );
}
