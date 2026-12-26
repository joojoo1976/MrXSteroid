import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import {
    evaluateParentFulfillmentStatus,
    type OrderState,
} from '../../../../../server/payments/orderStateMachine';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(
    _req: NextRequest,
    context: { params: Promise<{ ref: string }> },
) {
    const { ref } = await context.params;
    const parentRef = (ref || '').trim();
    if (!parentRef || parentRef.length < 3 || parentRef.length > 100) {
        return NextResponse.json({ success: false, error: 'Invalid order reference' }, { status: 400 });
    }

    const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) {
        return NextResponse.json({ success: false, error: 'Order tracking unavailable' }, { status: 503 });
    }

    const supabase = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });

    const { data: children, error } = await supabase
        .from('orders')
        .select('id, parent_order_ref, child_ref, checkout_state, payment_status, currency, total_minor, tax_total_minor, session_expires_at, sender_identity, created_at')
        .or(`parent_order_ref.eq.${parentRef},child_ref.eq.${parentRef}`);

    if (error) {
        return NextResponse.json({ success: false, error: 'Failed to load order status' }, { status: 500 });
    }

    const rows = Array.isArray(children) ? children : [];
    const { data: proofs } = await supabase
        .from('instapay_proofs')
        .select('id, reference_code, status, submitted_at')
        .eq('parent_order_ref', parentRef)
        .order('submitted_at', { ascending: false });

    if (rows.length === 0 && (!proofs || proofs.length === 0)) {
        return NextResponse.json({ success: false, error: 'الطلب غير موجود' }, { status: 404 });
    }

    const evaluated = evaluateParentFulfillmentStatus(
        rows.map((r) => ({
            childRef: String(r.child_ref || r.id),
            state: (r.checkout_state as OrderState) || (r.payment_status === 'paid' ? 'PAID' : 'PAYMENT_PENDING'),
        }))
    );

    return NextResponse.json({
        success: true,
        parentOrderRef: parentRef,
        ...evaluated,
        children: rows.map((r) => ({
            childRef: r.child_ref || r.id,
            state: r.checkout_state || (r.payment_status === 'paid' ? 'PAID' : 'PAYMENT_PENDING'),
            currency: r.currency,
            totalMinor: r.total_minor,
            taxTotalMinor: r.tax_total_minor,
            sessionExpiresAt: r.session_expires_at,
            senderIdentity: r.sender_identity,
        })),
        instapayProofs: proofs ?? [],
    });
}
