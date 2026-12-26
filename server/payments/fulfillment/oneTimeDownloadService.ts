/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  server/payments/fulfillment/oneTimeDownloadService.ts
 *
 *  Single-use signed download token + Gmail SMTP (`foryoutalk@gmail.com`)
 *  fulfillment dispatcher with:
 *  - max_downloads = 1 strictly enforced (atomic consume check)
 *  - Signed token carries order ref + expiry; raw file NEVER emailed
 *  - SHA-256 hash stored server-side; plaintext token never logged
 *  - Exponential backoff retry policy + dead-letter state
 *  - Fourthwall deduplication: when Fourthwall already sends a receipt or
 *    fulfillment email, NEVER send a conflicting download link; label ours
 *    explicitly as the official activation notice referencing Fourthwall's id
 *  - Tracks live sender identity (`foryoutalk@gmail.com` or custom Google
 *    Workspace sender via `SMTP_FROM_ADDRESS` with `Reply-To: foryoutalk@gmail.com`)
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { createHash, createHmac, randomBytes, timingSafeEqual } from 'crypto';
import { createTransport } from 'nodemailer';
import type { SupabaseClient } from '@supabase/supabase-js';

export const DEFAULT_GMAIL_SENDER = 'foryoutalk@gmail.com';
export const DEFAULT_MAX_RETRIES = 4;

export interface FulfillmentEmailIdentity {
    fromAddress: string;
    replyTo: string;
    senderName: string;
    mode: 'gmail_smtp' | 'workspace_custom_domain';
}

export function resolveFulfillmentSenderIdentity(env: NodeJS.ProcessEnv = process.env): FulfillmentEmailIdentity {
    const customFrom = (env.SMTP_FROM_ADDRESS || '').trim();
    const replyTo = (env.SMTP_REPLY_TO || DEFAULT_GMAIL_SENDER).trim();
    const senderName = (env.SMTP_SENDER_NAME || 'MrXSteroid.com').trim();
    if (customFrom && !customFrom.toLowerCase().endsWith('@gmail.com')) {
        return {
            fromAddress: customFrom,
            replyTo,
            senderName,
            mode: 'workspace_custom_domain',
        };
    }
    return {
        fromAddress: (env.SMTP_USER || DEFAULT_GMAIL_SENDER).trim(),
        replyTo,
        senderName,
        mode: 'gmail_smtp',
    };
}

function tokenSecret(): string {
    const s = process.env.CHECKOUT_TOKEN_SECRET || process.env.QUOTE_TOKEN_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!s) throw new Error('CHECKOUT_TOKEN_SECRET is required for download token signing.');
    return s;
}

export function hashDownloadToken(rawToken: string): string {
    return createHash('sha256').update(rawToken).digest('hex');
}

export function issueOneTimeDownloadToken(params: {
    parentOrderRef: string;
    childRef: string;
    email: string;
    ttlHours?: number;
    now?: Date;
}): {
    rawToken: string;
    tokenHash: string;
    signedToken: string;
    expiresAt: string;
} {
    const now = params.now ?? new Date();
    const ttlHours = params.ttlHours ?? (Number(process.env.DOWNLOAD_TOKEN_TTL_HOURS) || 24);
    const expiresAt = new Date(now.getTime() + ttlHours * 60 * 60 * 1000).toISOString();
    const rawToken = randomBytes(32).toString('base64url');
    const tokenHash = hashDownloadToken(rawToken);
    const sig = createHmac('sha256', tokenSecret())
        .update(`${rawToken}.${params.childRef}.${expiresAt}`)
        .digest('base64url');
    const signedToken = `${rawToken}.${sig}`;
    return { rawToken, tokenHash, signedToken, expiresAt };
}

export function verifySignedDownloadTokenFormat(signedToken: string, childRef: string, expiresAt: string): boolean {
    const parts = signedToken.split('.');
    if (parts.length !== 2 || !parts[0] || !parts[1]) return false;
    const [rawToken, sig] = parts;
    const expected = createHmac('sha256', tokenSecret())
        .update(`${rawToken}.${childRef}.${expiresAt}`)
        .digest();
    let received: Buffer;
    try {
        received = Buffer.from(sig, 'base64url');
    } catch {
        return false;
    }
    return expected.length === received.length && timingSafeEqual(expected, received);
}

/** Exponential backoff in seconds: 60, 120, 240, 480... capped at 1 hour. */
export function computeRetryDelaySeconds(retryCount: number): number {
    return Math.min(3600, 60 * Math.pow(2, Math.max(0, retryCount)));
}

export interface ComposeFulfillmentEmailInput {
    parentOrderRef: string;
    childRef: string;
    downloadPageUrl?: string;
    expiresAt?: string;
    /** When Fourthwall already sends its own receipt/fulfillment email, avoid duplicate links. */
    fourthwallReceiptRef?: string | null;
    locale?: 'ar' | 'en';
}

export function composeFulfillmentEmail(input: ComposeFulfillmentEmailInput): {
    subject: string;
    text: string;
    html: string;
    kind: 'direct_one_time_link' | 'fourthwall_activation_notice';
} {
    const isAr = (input.locale ?? 'ar') === 'ar';

    if (input.fourthwallReceiptRef) {
        const subject = isAr
            ? `إشعار التفعيل الرسمي لطلبك ${input.parentOrderRef} (مرجع Fourthwall: ${input.fourthwallReceiptRef})`
            : `Official Activation Notice for Order ${input.parentOrderRef} (Fourthwall Receipt: ${input.fourthwallReceiptRef})`;
        const text = isAr
            ? [
                `تم تأكيد دفع طلبك رقم ${input.parentOrderRef}.`,
                `هذا إشعار التفعيل الرسمي من MrXSteroid.com مرجعاً إلى إيصال متجر Fourthwall رقم: ${input.fourthwallReceiptRef}.`,
                `لعدم تكرار روابط التحميل، استخدم رابط التسليم الرسمي الوارد في إيصال Fourthwall الخاص بك.`,
                `للمساعدة خلال 24 ساعة: foryoutalk@gmail.com`,
            ].join('\n\n')
            : [
                `Payment confirmed for order ${input.parentOrderRef}.`,
                `This is your official activation notice from MrXSteroid.com referencing Fourthwall receipt: ${input.fourthwallReceiptRef}.`,
                `To avoid duplicate download links, please use the delivery link included in your Fourthwall receipt.`,
                `Support replies within 24 hours: foryoutalk@gmail.com`,
            ].join('\n\n');
        return {
            subject,
            text,
            html: `<div dir="${isAr ? 'rtl' : 'ltr'}" style="font-family:Tahoma,Arial,sans-serif;line-height:1.8"><p>${text.replace(/\n\n/g, '</p><p>')}</p></div>`,
            kind: 'fourthwall_activation_notice',
        };
    }

    const subject = isAr
        ? `رابط التحميل الرسمي لمرة واحدة — طلب رقم ${input.parentOrderRef}`
        : `Your One-Time Download Link — Order ${input.parentOrderRef}`;
    const url = input.downloadPageUrl ?? '';
    const exp = input.expiresAt ?? '';
    const text = isAr
        ? [
            `تم تأكيد دفع طلبك رقم ${input.parentOrderRef}.`,
            `افتح صفحة التحميل الآمنة (صالحة لتحميل واحد فقط وتنتهي في ${exp}):`,
            url,
            `لا نرسل الملف الخام داخل البريد. إذا انتهت صلاحية الرابط تواصل مع الدعم خلال 24 ساعة لإعادة الإصدار: foryoutalk@gmail.com`,
        ].join('\n\n')
        : [
            `Your payment is confirmed for order ${input.parentOrderRef}.`,
            `Open your secure download page (single-use, expires ${exp}):`,
            url,
            `If the link expires, contact support within 24 hours for reissue: foryoutalk@gmail.com`,
        ].join('\n\n');
    return {
        subject,
        text,
        html: `<div dir="${isAr ? 'rtl' : 'ltr'}" style="font-family:Tahoma,Arial,sans-serif;line-height:1.8">
            <p>${isAr ? `تم تأكيد دفع طلبك رقم <strong>${input.parentOrderRef}</strong>.` : `Payment confirmed for order <strong>${input.parentOrderRef}</strong>.`}</p>
            <p><a href="${url}" style="display:inline-block;padding:12px 20px;background:#C4A76A;color:#0E0E10;font-weight:700;text-decoration:none;border-radius:8px">${isAr ? 'فتح صفحة التحميل (مرة واحدة)' : 'Open One-Time Download Page'}</a></p>
            <p style="font-size:12px;color:#555">${isAr ? `صالح لتحميل واحد فقط وينتهي في: ${exp}` : `Valid for 1 download, expires: ${exp}`}</p>
        </div>`,
        kind: 'direct_one_time_link',
    };
}

export async function dispatchFulfillmentEmail(params: {
    to: string;
    composed: ReturnType<typeof composeFulfillmentEmail>;
    env?: NodeJS.ProcessEnv;
}): Promise<{ ok: boolean; senderIdentity: string; mode: FulfillmentEmailIdentity['mode']; error?: string }> {
    const env = params.env ?? process.env;
    const identity = resolveFulfillmentSenderIdentity(env);
    const pass = env.SMTP_PASS || env.GMAIL_APP_PASSWORD || env.SUPABASE_SMTP_PASSWORD || '';
    if (!pass) {
        return {
            ok: false,
            senderIdentity: identity.fromAddress,
            mode: identity.mode,
            error: 'SMTP credentials missing (set GMAIL_APP_PASSWORD or SMTP_PASS)',
        };
    }

    try {
        const transporter = createTransport({
            host: env.SMTP_HOST || 'smtp.gmail.com',
            port: Number(env.SMTP_PORT || 587),
            secure: Number(env.SMTP_PORT || 587) === 465,
            auth: { user: identity.fromAddress, pass },
        });
        await transporter.sendMail({
            from: `"${identity.senderName}" <${identity.fromAddress}>`,
            replyTo: identity.replyTo,
            to: params.to,
            subject: params.composed.subject,
            text: params.composed.text,
            html: params.composed.html,
        });
        return { ok: true, senderIdentity: identity.fromAddress, mode: identity.mode };
    } catch (err) {
        return {
            ok: false,
            senderIdentity: identity.fromAddress,
            mode: identity.mode,
            error: err instanceof Error ? err.message : String(err),
        };
    }
}

/**
 * Atomic single-use download consumption check (max_downloads === 1).
 * Works cleanly with Supabase or returns explicit expiry / used / invalid error.
 */
export async function consumeOneTimeToken(params: {
    supabase: SupabaseClient;
    signedToken: string;
    ip: string | null;
    userAgent: string | null;
    now?: Date;
}): Promise<{
    allowed: boolean;
    status: 200 | 403 | 404 | 410;
    reason: 'OK' | 'INVALID_TOKEN' | 'EXPIRED_TOKEN' | 'ALREADY_USED' | 'REVOKED';
    record?: {
        parentOrderRef: string;
        childRef: string;
        fileName: string;
        storagePath: string;
        expiresAt: string;
    };
}> {
    const rawToken = params.signedToken.split('.')[0];
    if (!rawToken) return { allowed: false, status: 404, reason: 'INVALID_TOKEN' };
    const tokenHash = hashDownloadToken(rawToken);
    const now = params.now ?? new Date();

    const { data: row, error } = await params.supabase
        .from('fulfillment_tokens')
        .select('id, parent_order_ref, child_ref, file_name, storage_path, expires_at, download_count, max_downloads, revoked_at')
        .eq('token_hash', tokenHash)
        .maybeSingle();

    if (error || !row) return { allowed: false, status: 404, reason: 'INVALID_TOKEN' };
    if (row.revoked_at) return { allowed: false, status: 403, reason: 'REVOKED' };
    if (new Date(row.expires_at).getTime() <= now.getTime()) {
        return { allowed: false, status: 410, reason: 'EXPIRED_TOKEN' };
    }
    if (!verifySignedDownloadTokenFormat(params.signedToken, row.child_ref, row.expires_at)) {
        return { allowed: false, status: 403, reason: 'INVALID_TOKEN' };
    }
    if (row.download_count >= row.max_downloads) {
        return { allowed: false, status: 410, reason: 'ALREADY_USED' };
    }

    // Atomic conditional increment: only succeeds if download_count is still 0
    const { data: updated, error: updateErr } = await params.supabase
        .from('fulfillment_tokens')
        .update({
            download_count: 1,
            downloaded_ip: params.ip,
            downloaded_user_agent: params.userAgent,
            downloaded_at: now.toISOString(),
        })
        .eq('id', row.id)
        .eq('download_count', 0)
        .select('id')
        .maybeSingle();

    if (updateErr || !updated) {
        return { allowed: false, status: 410, reason: 'ALREADY_USED' };
    }

    return {
        allowed: true,
        status: 200,
        reason: 'OK',
        record: {
            parentOrderRef: row.parent_order_ref,
            childRef: row.child_ref,
            fileName: row.file_name,
            storagePath: row.storage_path,
            expiresAt: row.expires_at,
        },
    };
}
