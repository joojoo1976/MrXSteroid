import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { readFile } from 'fs/promises';
import { join } from 'path';
import { consumeOneTimeToken } from '../../../../server/payments/fulfillment/oneTimeDownloadService';
import { clientIp } from '../../../../lib/ratelimit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(
    req: NextRequest,
    context: { params: Promise<{ token: string }> },
) {
    const { token } = await context.params;
    const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) {
        return NextResponse.json({ success: false, error: 'Download service unavailable' }, { status: 503 });
    }

    const supabase = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
    const result = await consumeOneTimeToken({
        supabase,
        signedToken: token,
        ip: clientIp(req),
        userAgent: req.headers.get('user-agent') || null,
    });

    if (!result.allowed || !result.record) {
        const messageMap: Record<string, string> = {
            INVALID_TOKEN: 'رابط التحميل غير صالح.',
            EXPIRED_TOKEN: 'انتهت صلاحية رابط التحميل. تواصل مع الدعم خلال 24 ساعة لإعادة الإصدار.',
            ALREADY_USED: 'تم استخدام رابط التحميل هذا من قبل (مسموح بتحميل واحد فقط). تواصل مع الدعم لإعادة الإصدار.',
            REVOKED: 'تم إلغاء رابط التحميل لهذا الطلب.',
        };
        return NextResponse.json(
            {
                success: false,
                code: result.reason,
                error: messageMap[result.reason] || 'تعذّر التحميل.',
                supportEmail: 'foryoutalk@gmail.com',
            },
            { status: result.status }
        );
    }

    try {
        const safeName = result.record.fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
        const filePath = join(process.cwd(), 'private', 'books', safeName);
        const content = await readFile(filePath);
        return new Response(new Uint8Array(content), {
            status: 200,
            headers: {
                'Content-Type': 'application/pdf',
                'Content-Disposition': `attachment; filename="${safeName}"`,
                'Content-Length': String(content.byteLength),
                'Cache-Control': 'private, no-store, max-age=0',
                'X-Content-Type-Options': 'nosniff',
                'X-Order-Reference': result.record.parentOrderRef,
            },
        });
    } catch {
        return NextResponse.json(
            {
                success: false,
                code: 'FILE_UNAVAILABLE',
                error: 'تم التحقق من الرابط ولكن الملف غير متاح حالياً على الخادم. تواصل مع الدعم: foryoutalk@gmail.com',
                orderRef: result.record.parentOrderRef,
                expiresAt: result.record.expiresAt,
            },
            { status: 503 }
        );
    }
}
