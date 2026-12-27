import { createClient } from '@supabase/supabase-js';
import { readEnv } from '../../../../shared/lib/env-reader';
import { enforceRateLimit, clientIp } from '../../../../lib/ratelimit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// In-memory rate limiting store for phone numbers (best-effort; per-process only).
const phoneRateLimit = new Map<string, { count: number; lastReset: number }>();
const PHONE_RATE_LIMIT_MAX = 5; // Max requests per phone per hour
const PHONE_RATE_LIMIT_WINDOW = 60 * 60 * 1000; // 1 hour in ms

const GENERIC_ERROR = { success: false, error: 'Unable to process request' } as const;
const GENERIC_OK = { success: true, email: null } as const;

function normalizeArabicNumerals(str: string): string {
    return str
        .replace(/[\u0660-\u0669]/g, (d) => String.fromCharCode(d.charCodeAt(0) - 1632 + 48))
        .replace(/[\u06F0-\u06F9]/g, (d) => String.fromCharCode(d.charCodeAt(0) - 1776 + 48));
}

function digitsOnly(value: string): string {
    return value.replace(/\D/g, '');
}

function phoneMatches(callerPhone: string, queryPhone: string): boolean {
    const callerDigits = digitsOnly(callerPhone);
    const queryDigits = digitsOnly(queryPhone);
    if (!callerDigits || !queryDigits) return false;
    if (callerDigits === queryDigits) return true;
    const callerTail = callerDigits.slice(-9);
    const queryTail = queryDigits.slice(-9);
    return callerTail.length >= 8 && callerTail === queryTail;
}

function checkPhoneRateLimit(phone: string): { allowed: boolean; remaining: number } {
    const now = Date.now();
    const key = digitsOnly(phone).substring(0, 15); // Normalize key

    const entry = phoneRateLimit.get(key);

    if (!entry || now - entry.lastReset > PHONE_RATE_LIMIT_WINDOW) {
        phoneRateLimit.set(key, { count: 1, lastReset: now });
        return { allowed: true, remaining: PHONE_RATE_LIMIT_MAX - 1 };
    }

    if (entry.count >= PHONE_RATE_LIMIT_MAX) {
        return { allowed: false, remaining: 0 };
    }

    entry.count++;
    return { allowed: true, remaining: PHONE_RATE_LIMIT_MAX - entry.count };
}

/**
 * Secure resolve-phone endpoint (server-side, authenticated, self-only).
 *
 * SECURITY (FIX-RPC-001 hardening):
 * - Rate limited per-IP and per-phone (best-effort in-memory).
 * - Uses SUPABASE_SERVICE_ROLE_KEY only (no anon fallback) and fails closed.
 * - Verifies caller JWT and enforces self-phone ownership in app code.
 * - Performs lookup via service-role query (no SECURITY INVOKER RPC relying on auth.uid()).
 * - Returns generic, uniform responses to prevent account/phone enumeration.
 */
export async function POST(req: Request): Promise<Response> {
    try {
        // 1. Rate limit to prevent phone enumeration abuse
        const ip = clientIp(req);
        const ipRate = await enforceRateLimit(`resolve-phone:${ip}`);
        if (!ipRate.success) {
            return Response.json(GENERIC_ERROR, { status: 429, headers: { 'Retry-After': '60' } });
        }

        const body = await req.json().catch(() => null);
        if (!body || typeof body.phone !== 'string') {
            return Response.json(GENERIC_ERROR, { status: 400 });
        }

        const rawPhone = body.phone.trim();
        const normalized = normalizeArabicNumerals(rawPhone);
        const cleanPhone = normalized.replace(/[\s\-()]/g, '');

        if (!cleanPhone || cleanPhone.length < 7) {
            return Response.json(GENERIC_ERROR, { status: 400 });
        }

        // 2. Phone-specific rate limit (best-effort per process).
        const phoneRate = checkPhoneRateLimit(cleanPhone);
        if (!phoneRate.allowed) {
            return Response.json(GENERIC_ERROR, { status: 429, headers: { 'Retry-After': '3600' } });
        }

        // 3. Fail closed on missing server configuration.
        const supabaseUrl = readEnv('SUPABASE_URL') || readEnv('NEXT_PUBLIC_SUPABASE_URL');
        const supabaseKey = readEnv('SUPABASE_SERVICE_ROLE_KEY');
        if (!supabaseUrl || !supabaseKey) {
            return Response.json(GENERIC_ERROR, { status: 500 });
        }

        const supabase = createClient(supabaseUrl, supabaseKey, {
            auth: { autoRefreshToken: false, persistSession: false },
        });

        // 4. Require authenticated caller (explicit JWT verification).
        const authHeader = req.headers.get('authorization');
        if (!authHeader?.startsWith('Bearer ')) {
            return Response.json(GENERIC_ERROR, { status: 403 });
        }

        const token = authHeader.substring(7).trim();
        if (!token) {
            return Response.json(GENERIC_ERROR, { status: 403 });
        }

        const { data: userData, error: userError } = await supabase.auth.getUser(token);
        const user = userData?.user;
        if (userError || !user) {
            return Response.json(GENERIC_ERROR, { status: 403 });
        }

        // 5. Authoritative self-phone ownership check in app code.
        const { data: profile, error: profileError } = await supabase
            .from('profiles')
            .select('phone_number, email')
            .eq('id', user.id)
            .maybeSingle();

        if (profileError || !profile?.phone_number) {
            return Response.json(GENERIC_ERROR, { status: 403 });
        }

        if (!phoneMatches(profile.phone_number, cleanPhone)) {
            return Response.json(GENERIC_ERROR, { status: 403 });
        }

        // 6. Lookup via service-role query (no auth.uid()-dependent RPC).
        const email = typeof profile.email === 'string' && profile.email
            ? profile.email
            : (typeof user.email === 'string' ? user.email : null);

        if (!email) {
            return Response.json(GENERIC_OK, { status: 200 });
        }

        return Response.json({ success: true, email }, { status: 200 });
    } catch {
        // Uniform response to prevent enumeration/signature leaks.
        return Response.json(GENERIC_ERROR, { status: 500 });
    }
}

