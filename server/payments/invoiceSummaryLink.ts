/**
 * Signed, expiring shareable invoice summary link (Element #8).
 */

import { createHmac, timingSafeEqual } from 'crypto';

export interface InvoiceSummaryTokenPayload {
    v: 1;
    parentOrderRef: string;
    iat: number;
    exp: number;
}

function secret(): string {
    const s = process.env.CHECKOUT_TOKEN_SECRET || process.env.QUOTE_TOKEN_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!s) throw new Error('CHECKOUT_TOKEN_SECRET is required to sign invoice links.');
    return s;
}

export function signInvoiceSummaryToken(
    parentOrderRef: string,
    ttlSeconds = 7 * 24 * 60 * 60,
    nowSec = Math.floor(Date.now() / 1000),
): { token: string; expiresAt: string } {
    const payload: InvoiceSummaryTokenPayload = {
        v: 1,
        parentOrderRef,
        iat: nowSec,
        exp: nowSec + ttlSeconds,
    };
    const body = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
    const sig = createHmac('sha256', secret()).update(body).digest('base64url');
    return {
        token: `${body}.${sig}`,
        expiresAt: new Date(payload.exp * 1000).toISOString(),
    };
}

export function verifyInvoiceSummaryToken(
    token: string,
    nowSec = Math.floor(Date.now() / 1000),
): InvoiceSummaryTokenPayload {
    const parts = token.split('.');
    if (parts.length !== 2 || !parts[0] || !parts[1]) {
        throw new Error('INVOICE_LINK_MALFORMED');
    }
    const [body, sig] = parts;
    const expected = createHmac('sha256', secret()).update(body).digest();
    const received = Buffer.from(sig, 'base64url');
    if (expected.length !== received.length || !timingSafeEqual(expected, received)) {
        throw new Error('INVOICE_LINK_BAD_SIGNATURE');
    }
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as InvoiceSummaryTokenPayload;
    if (!payload || payload.v !== 1 || !payload.parentOrderRef) {
        throw new Error('INVOICE_LINK_MALFORMED');
    }
    if (payload.exp <= nowSec) {
        throw new Error('INVOICE_LINK_EXPIRED');
    }
    return payload;
}
