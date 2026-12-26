import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { clientIp, enforceRateLimit } from '../../../../lib/ratelimit';
import { signSaveCartToken, verifySaveCartToken } from '../../../../server/payments/saveCart';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const SaveCartSchema = z.object({
    region: z.enum(['EG', 'GLOBAL']),
    items: z.array(
        z.object({
            sku: z.enum(['digital', 'bundle', 'coaching', 'coaching_addon', 'consultation']),
            quantity: z.number().int().min(1).max(99),
        })
    ).min(1).max(20),
    fxRateUsdToEgpMicros: z.number().int().positive().nullable().optional(),
});

export async function POST(req: NextRequest) {
    const rate = await enforceRateLimit(`save-cart:${clientIp(req)}`);
    if (!rate.success) {
        return NextResponse.json({ success: false, error: 'Too many requests' }, { status: 429 });
    }

    let raw: unknown;
    try {
        raw = await req.json();
    } catch {
        return NextResponse.json({ success: false, error: 'Invalid JSON' }, { status: 400 });
    }

    const parsed = SaveCartSchema.safeParse(raw);
    if (!parsed.success) {
        return NextResponse.json({ success: false, error: 'Validation failed' }, { status: 400 });
    }

    try {
        const result = signSaveCartToken({
            region: parsed.data.region,
            items: parsed.data.items,
            fxRateUsdToEgpMicros: parsed.data.fxRateUsdToEgpMicros ?? null,
            fxCapturedAt: parsed.data.fxRateUsdToEgpMicros ? new Date().toISOString() : null,
        });
        const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://mrxsteroid.com';
        return NextResponse.json({
            success: true,
            token: result.token,
            restoreUrl: `${baseUrl}/ar/checkout?cart=${encodeURIComponent(result.token)}`,
            expiresAt: result.expiresAt,
        });
    } catch (err) {
        return NextResponse.json(
            { success: false, error: err instanceof Error ? err.message : 'Token signing unavailable' },
            { status: 500 }
        );
    }
}

export async function GET(req: NextRequest) {
    const token = req.nextUrl.searchParams.get('token')?.trim() || '';
    if (!token) {
        return NextResponse.json({ success: false, error: 'Missing token' }, { status: 400 });
    }
    try {
        const payload = verifySaveCartToken(token);
        return NextResponse.json({ success: true, cart: payload });
    } catch (err) {
        const code = err instanceof Error ? err.message : 'INVALID_TOKEN';
        const status = code === 'SAVE_CART_EXPIRED' ? 410 : 400;
        return NextResponse.json({ success: false, code, error: 'رابط حفظ السلة غير صالح أو منتهي الصلاحية.' }, { status });
    }
}
