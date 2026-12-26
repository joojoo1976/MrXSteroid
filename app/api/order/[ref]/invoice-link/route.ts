import { NextRequest, NextResponse } from 'next/server';
import {
    signInvoiceSummaryToken,
    verifyInvoiceSummaryToken,
} from '../../../../../server/payments/invoiceSummaryLink';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(
    req: NextRequest,
    context: { params: Promise<{ ref: string }> },
) {
    const { ref } = await context.params;
    const token = req.nextUrl.searchParams.get('token')?.trim();

    if (token) {
        try {
            const payload = verifyInvoiceSummaryToken(token);
            if (payload.parentOrderRef !== ref) {
                return NextResponse.json({ success: false, error: 'رابط الفاتورة لا يطابق رقم الطلب.' }, { status: 403 });
            }
            return NextResponse.json({ success: true, verified: true, parentOrderRef: payload.parentOrderRef, exp: payload.exp });
        } catch (err) {
            const code = err instanceof Error ? err.message : 'INVALID_TOKEN';
            return NextResponse.json(
                { success: false, code, error: 'رابط الفاتورة غير صالح أو منتهي الصلاحية.' },
                { status: code === 'INVOICE_LINK_EXPIRED' ? 410 : 400 }
            );
        }
    }

    try {
        const signed = signInvoiceSummaryToken(ref);
        const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://mrxsteroid.com';
        return NextResponse.json({
            success: true,
            parentOrderRef: ref,
            shareUrl: `${baseUrl}/api/order/${encodeURIComponent(ref)}/invoice-link?token=${encodeURIComponent(signed.token)}`,
            expiresAt: signed.expiresAt,
        });
    } catch (err) {
        return NextResponse.json(
            { success: false, error: err instanceof Error ? err.message : 'Signing unavailable' },
            { status: 500 }
        );
    }
}
