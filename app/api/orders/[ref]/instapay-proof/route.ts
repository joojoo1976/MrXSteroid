import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@supabase/supabase-js';
import { clientIp, enforceRateLimit } from '../../../../../lib/ratelimit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const ProofSchema = z.object({
    referenceCode: z.string().trim().min(4).max(120),
    childRef: z.string().trim().max(96).optional(),
    receiptPath: z.string().trim().max(300).optional(),
});

export async function POST(
    req: NextRequest,
    context: { params: Promise<{ ref: string }> },
) {
    const ip = clientIp(req);
    const rate = await enforceRateLimit(`instapay-proof:${ip}`);
    if (!rate.success) {
        return NextResponse.json({ success: false, error: 'Too many requests' }, { status: 429 });
    }

    const { ref } = await context.params;
    const parentOrderRef = (ref || '').trim();
    if (!parentOrderRef || parentOrderRef.length < 3 || parentOrderRef.length > 100) {
        return NextResponse.json({ success: false, error: 'رقم الطلب غير صالح' }, { status: 400 });
    }

    let raw: unknown;
    try {
        raw = await req.json();
    } catch {
        return NextResponse.json({ success: false, error: 'Invalid JSON body' }, { status: 400 });
    }

    const parsed = ProofSchema.safeParse(raw);
    if (!parsed.success) {
        return NextResponse.json(
            { success: false, error: 'أدخل مرجع تحويل إنستاباي صحيح (4 أحرف على الأقل).' },
            { status: 400 }
        );
    }

    const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) {
        return NextResponse.json({ success: false, error: 'Proof storage unavailable' }, { status: 503 });
    }

    const supabase = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
    const nowIso = new Date().toISOString();

    const { data, error } = await supabase
        .from('instapay_proofs')
        .insert({
            parent_order_ref: parentOrderRef,
            child_ref: parsed.data.childRef ?? null,
            reference_code: parsed.data.referenceCode,
            receipt_path: parsed.data.receiptPath ?? null,
            status: 'submitted',
            submitted_ip: ip,
            submitted_at: nowIso,
        })
        .select('id, parent_order_ref, reference_code, status, submitted_at')
        .single();

    if (error || !data) {
        return NextResponse.json({ success: false, error: 'تعذر حفظ مرجع التحويل، حاول مرة أخرى.' }, { status: 500 });
    }

    await supabase.from('audit_log').insert({
        actor_type: 'buyer',
        action: 'instapay.proof_submitted',
        entity_type: 'order',
        entity_id: parentOrderRef,
        new_state: {
            proof_id: data.id,
            reference_code: data.reference_code,
            ip,
        },
        created_at: nowIso,
    });

    return NextResponse.json({
        success: true,
        proof: data,
        messageAr: 'تم استلام مرجع تحويل إنستاباي وإرفاقه بطلبك — سيتم التحقق خلال 24 ساعة.',
    }, { status: 201 });
}
