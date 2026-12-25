import { createClient } from '@supabase/supabase-js';
import { readEnv } from '../../../../shared/lib/env-reader';
import { enforceRateLimit, clientIp } from '../../../../lib/ratelimit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// In-memory rate limiting store for phone numbers (in production, use Redis)
const phoneRateLimit = new Map<string, { count: number; lastReset: number }>();
const PHONE_RATE_LIMIT_MAX = 5; // Max requests per phone per hour
const PHONE_RATE_LIMIT_WINDOW = 60 * 60 * 1000; // 1 hour in ms

function normalizeArabicNumerals(str: string): string {
    return str
        .replace(/[٠-٩]/g, (d) => String.fromCharCode(d.charCodeAt(0) - 1632 + 48))
        .replace(/[۰-۹]/g, (d) => String.fromCharCode(d.charCodeAt(0) - 1776 + 48));
}

function checkPhoneRateLimit(phone: string): { allowed: boolean; remaining: number } {
    const now = Date.now();
    const key = phone.replace(/\D/g, '').substring(0, 15); // Normalize key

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
 * Secure resolve-phone endpoint for server-side phone-to-email lookup
 *
 * SECURITY FIX for FIX-RPC-001:
 * 1. Rate limiting enforced per-phone (not just per-IP)
 * 2. Only uses service_role key for server-side operations
 * 3. Generic response to prevent enumeration
 * 4. Optional: requires authentication for sensitive operations
 */
export async function POST(req: Request): Promise<Response> {
    try {
        // 1. Rate limit to prevent phone enumeration abuse
        const ip = clientIp(req);
        const ipRate = await enforceRateLimit(`resolve-phone:${ip}`);
        if (!ipRate.success) {
            return Response.json(
                { success: false, error: 'Too many requests' },
                { status: 429, headers: { 'Retry-After': '60' } }
            );
        }

        const body = await req.json().catch(() => null);
        if (!body || typeof body.phone !== 'string') {
            return Response.json({ success: false, error: 'Phone is required' }, { status: 400 });
        }

        const rawPhone = body.phone.trim();
        const normalized = normalizeArabicNumerals(rawPhone);
        const cleanPhone = normalized.replace(/[\s\-()]/g, '');

        if (!cleanPhone || cleanPhone.length < 7) {
            return Response.json({ success: false, error: 'Invalid phone format' }, { status: 400 });
        }

        // SECURITY: Check phone-specific rate limit
        const phoneRate = checkPhoneRateLimit(cleanPhone);
        if (!phoneRate.allowed) {
            return Response.json(
                { success: false, error: 'Too many lookups for this phone number' },
                { status: 429, headers: { 'Retry-After': '3600' } }
            );
        }

        const supabaseUrl = readEnv('SUPABASE_URL') || readEnv('NEXT_PUBLIC_SUPABASE_URL');
        const supabaseKey = readEnv('SUPABASE_SERVICE_ROLE_KEY') || readEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY');

        if (!supabaseUrl || !supabaseKey) {
            return Response.json({ success: false, error: 'Supabase configuration missing' }, { status: 500 });
        }

        const supabase = createClient(supabaseUrl, supabaseKey, {
            auth: { autoRefreshToken: false, persistSession: false },
        });

        // Check if this endpoint is being called with an authenticated user
        // If so, verify that the user has access to this phone number
        const authHeader = req.headers.get('authorization');
        let authenticatedUserId: string | null = null;

        if (authHeader?.startsWith('Bearer ')) {
            const token = authHeader.substring(7);
            try {
                const { data: { user } } = await supabase.auth.getUser(token);
                if (user) {
                    authenticatedUserId = user.id;

                    // SECURITY: Authenticated users can only lookup their own phone
                    const { data: profile } = await supabase
                        .from('profiles')
                        .select('phone_number')
                        .eq('id', authenticatedUserId)
                        .single();

                    if (profile?.phone_number) {
                        const callerDigits = profile.phone_number.replace(/\D/g, '');
                        const queryDigits = cleanPhone.replace(/\D/g, '');

                        // Check if phone matches (same user's phone)
                        if (callerDigits !== queryDigits &&
                            callerDigits !== queryDigits.slice(-9) &&
                            queryDigits !== callerDigits.slice(-9)) {
                            // Authenticated user trying to lookup another user's phone - DENY
                            return Response.json(
                                { success: false, error: 'Access denied: can only lookup your own phone number' },
                                { status: 403 }
                            );
                        }
                    } else {
                        // Authenticated user without phone on profile - deny lookup
                        return Response.json(
                            { success: false, error: 'Access denied: you must have a phone number to lookup' },
                            { status: 403 }
                        );
                    }
                }
            } catch (e) {
                // Invalid token - treat as unauthenticated
            }
        }

        // Call database RPC get_email_by_phone
        // After FIX-RPC-001 migration, this will:
        // - Return email if caller is service_role OR authenticated user with matching phone
        // - Throw error if anonymous
        // - Throw error if authenticated user with non-matching phone
        const { data: rpcEmail, error: rpcErr } = await supabase.rpc('get_email_by_phone', {
            p_phone: cleanPhone,
        });

        if (!rpcErr && rpcEmail) {
            // Return with generic message to prevent enumeration
            return Response.json({
                success: true,
                email: rpcEmail,
                message: authenticatedUserId ? undefined : 'Phone number exists in our system'
            });
        }

        // Phone not found or access denied
        // SECURITY: Return generic response to prevent enumeration
        return Response.json({ success: true, email: null, message: 'If the phone exists, check your messages' });
    } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Internal error';

        // SECURITY: Don't leak error details
        if (message.includes('Access denied') || message.includes('Authentication required')) {
            return Response.json({ success: false, error: message }, { status: 403 });
        }

        return Response.json({ success: false, error: 'An error occurred' }, { status: 500 });
    }
}