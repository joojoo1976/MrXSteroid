import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@supabase/supabase-js';
import { clientIp, enforceRateLimit } from '../../../../lib/ratelimit';
import {
    CONSENT_WORDING_VERSION,
    buildRebuildOrderPlan,
} from '../../../../server/payments/checkoutRebuildService';
import {
    TaxConfigurationError,
    TAX_UNCONFIGURED_AR_MESSAGE,
    loadMerchantTaxConfigFromEnv,
    loadTaxRulesFromEnv,
    type TaxRuleRecord,
} from '../../../../server/payments/taxRules';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const LockSchema = z.object({
    region: z.enum(['EG', 'GLOBAL']),
    egyptMethod: z.enum(['kashier', 'instapay']).optional(),
    countryCode: z.string().min(2).max(2),
    governorate: z.string().max(80).optional().nullable(),
    email: z.string().email(),
    fullName: z.string().min(2).max(200),
    phone: z.string().max(30).optional(),
    items: z.array(
        z.object({
            sku: z.enum(['digital', 'bundle', 'coaching', 'coaching_addon', 'consultation']),
            quantity: z.number().int().min(1).max(99),
        })
    ).min(1).max(20),
    digitalDeliveryConsent: z.boolean(),
    consentWordingVersion: z.string().max(64).optional(),
    idempotencyKey: z.string().min(1).max(200).optional(),
});

function getSupabaseAdminOptional() {
    const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) return null;
    return createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
}

export async function POST(req: NextRequest) {
    const ip = clientIp(req);
    const rate = await enforceRateLimit(`checkout-lock:${ip}`);
    if (!rate.success) {
        return NextResponse.json({ success: false, error: 'Too many requests' }, { status: 429 });
    }

    let raw: unknown;
    try {
        raw = await req.json();
    } catch {
        return NextResponse.json({ success: false, error: 'Invalid JSON body' }, { status: 400 });
    }

    const parsed = LockSchema.safeParse(raw);
    if (!parsed.success) {
        return NextResponse.json(
            { success: false, error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
            { status: 400 }
        );
    }

    const input = parsed.data;
    const hasDigital = input.items.some((i) => i.sku === 'digital' || i.sku === 'bundle' || i.sku === 'coaching');
    if (hasDigital && !input.digitalDeliveryConsent) {
        return NextResponse.json(
            {
                success: false,
                code: 'DIGITAL_CONSENT_REQUIRED',
                error: 'يجب الموافقة على إقرار التسليم الرقمي قبل تثبيت الطلب.',
            },
            { status: 400 }
        );
    }

    try {
        const merchantTax = loadMerchantTaxConfigFromEnv();
        const supabase = getSupabaseAdminOptional();

        let taxRules: TaxRuleRecord[] = loadTaxRulesFromEnv();
        if (supabase && taxRules.length === 0) {
            const { data } = await supabase
                .from('tax_rules')
                .select('id, jurisdiction_key, tax_category, rate_bps, tax_basis, tax_exempt_reason, effective_from, effective_to, legal_basis, source_note, active')
                .eq('active', true);
            if (Array.isArray(data)) {
                taxRules = data.map((row) => ({
                    id: String(row.id),
                    jurisdictionKey: String(row.jurisdiction_key),
                    taxCategory: row.tax_category,
                    rateBps: Number(row.rate_bps),
                    taxBasis: row.tax_basis,
                    taxExemptReason: row.tax_exempt_reason ?? null,
                    effectiveFrom: String(row.effective_from),
                    effectiveTo: row.effective_to ?? null,
                    legalBasis: String(row.legal_basis),
                    sourceNote: row.source_note ?? null,
                    active: Boolean(row.active),
                }));
            }
        }

        const plan = buildRebuildOrderPlan({
            region: input.region,
            egyptMethod: input.egyptMethod,
            countryCode: input.countryCode,
            governorate: input.governorate,
            items: input.items,
            merchantTax,
            taxRules,
        });

        // Best-effort consent log & audit trail when DB is configured
        if (supabase) {
            const userAgent = req.headers.get('user-agent') || null;
            const nowIso = new Date().toISOString();
            await supabase.from('consent_log').insert({
                parent_order_ref: plan.parentOrderRef,
                email: input.email,
                consent_type: 'digital_delivery_waiver',
                wording_version: input.consentWordingVersion || CONSENT_WORDING_VERSION,
                accepted_at: nowIso,
                ip_address: ip,
                user_agent: userAgent,
            });
            await supabase.from('audit_log').insert({
                actor_type: 'buyer',
                action: 'order.locked',
                entity_type: 'order',
                entity_id: plan.parentOrderRef,
                new_state: {
                    parent_order_ref: plan.parentOrderRef,
                    state: 'LOCKED',
                    region: plan.region,
                    is_split: plan.split.isSplit,
                    children: plan.children.map((c) => ({
                        child_ref: c.childRef,
                        gateway: c.gateway,
                        total_minor: c.totalMinor,
                        tax_total_minor: c.taxTotalMinor,
                        currency: c.currency,
                    })),
                    ip,
                },
                created_at: nowIso,
            });
        }

        return NextResponse.json({
            success: true,
            state: 'LOCKED',
            ...plan,
        }, { status: 200 });
    } catch (err) {
        if (err instanceof TaxConfigurationError) {
            return NextResponse.json(
                {
                    success: false,
                    code: err.code,
                    error: TAX_UNCONFIGURED_AR_MESSAGE,
                    details: err.message,
                },
                { status: 422 }
            );
        }
        const message = err instanceof Error ? err.message : String(err);
        return NextResponse.json({ success: false, error: message }, { status: 400 });
    }
}
