/**
 * Save-Cart signed token with locked FX snapshot (§8).
 * Explicitly separated from Kashier's 30-minute payment session TTL:
 * restoring a saved cart preserves items + FX snapshot and requires re-lock.
 */

import { createHash, createHmac, timingSafeEqual } from 'crypto';
import type { RebuildSku } from './minorUnits';

export const DEFAULT_SAVE_CART_TTL_SECONDS = 24 * 60 * 60; // 24 hours

export interface SavedCartPayload {
    v: 1;
    iat: number;
    exp: number;
    region: 'EG' | 'GLOBAL';
    items: Array<{ sku: RebuildSku; quantity: number }>;
    fxRateUsdToEgpMicros: number | null; // integer scaled by 1,000,000
    fxCapturedAt: string | null;
}

function secret(): string {
    const s = process.env.CHECKOUT_TOKEN_SECRET || process.env.QUOTE_TOKEN_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!s) throw new Error('CHECKOUT_TOKEN_SECRET is required to sign save-cart tokens.');
    return s;
}

export function hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
}

export function signSaveCartToken(
    input: Omit<SavedCartPayload, 'v' | 'iat' | 'exp'>,
    ttlSeconds = DEFAULT_SAVE_CART_TTL_SECONDS,
    nowSec = Math.floor(Date.now() / 1000),
): { token: string; tokenHash: string; payload: SavedCartPayload; expiresAt: string } {
    const payload: SavedCartPayload = {
        v: 1,
        iat: nowSec,
        exp: nowSec + ttlSeconds,
        region: input.region,
        items: input.items,
        fxRateUsdToEgpMicros: input.fxRateUsdToEgpMicros,
        fxCapturedAt: input.fxCapturedAt,
    };
    const body = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
    const sig = createHmac('sha256', secret()).update(body).digest('base64url');
    const token = `${body}.${sig}`;
    return {
        token,
        tokenHash: hashToken(token),
        payload,
        expiresAt: new Date(payload.exp * 1000).toISOString(),
    };
}

export function verifySaveCartToken(token: string, nowSec = Math.floor(Date.now() / 1000)): SavedCartPayload {
    const parts = token.split('.');
    if (parts.length !== 2 || !parts[0] || !parts[1]) {
        throw new Error('SAVE_CART_MALFORMED');
    }
    const [body, sig] = parts;
    const expected = createHmac('sha256', secret()).update(body).digest();
    const received = Buffer.from(sig, 'base64url');
    if (expected.length !== received.length || !timingSafeEqual(expected, received)) {
        throw new Error('SAVE_CART_BAD_SIGNATURE');
    }
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as SavedCartPayload;
    if (!payload || payload.v !== 1 || !Array.isArray(payload.items)) {
        throw new Error('SAVE_CART_MALFORMED');
    }
    if (payload.exp <= nowSec) {
        throw new Error('SAVE_CART_EXPIRED');
    }
    return payload;
}
