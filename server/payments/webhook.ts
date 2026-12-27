/**
 * â•”â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•—
 * â•‘  ðŸ”” MULTI-GATEWAY WEBHOOK HANDLER                                        â•‘
 * â•‘  Route: /api/payments/webhook                                            â•‘
 * â•‘  Secondary webhook endpoint for payment gateway notifications             â•‘
 * â•‘  Uses the same idempotent Strategy Pattern as callback.ts                 â•‘
 * â•‘                                                                          â•‘
 * â•‘  DUAL-MODE HANDLER:                                                       â•‘
 * â•‘  Works on BOTH the Vercel Node runtime (legacy VercelRequest, which is    â•‘
 * â•‘  what this project actually receives â€” req.body) AND the Web Fetch API    â•‘
 * â•‘  signature (standard Request â€” req.text(), exact raw bytes for Stripe).   â•‘
 * â•‘  The runtime mode is detected at invocation time via the presence of a    â•‘
 * â•‘  second `res` argument.                                                   â•‘
 * â•šâ•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
 */

import crypto from 'crypto';
import type { VercelRequest, VercelResponse } from './gateways/vercel-types';
import { createClient } from '@supabase/supabase-js';
import { PaymentFactory } from './gateways/PaymentFactory';
import { applyProviderVerdict } from './fulfillmentService';
import { ingestRefundEvent } from './refund/refundEvent';
import type { GatewayName, IPaymentGateway } from './gateways/IPaymentGateway';

/**
 * Admin Supabase client for the webhook handler.
 * SECURITY: no hardcoded fallback values. This handler writes to `invoices`
 * and `profiles` (subscription activation), so it must use the service-role
 * key â€” never the anon key, which would rely on RLS designed for
 * unprivileged clients and could silently under- or over-permission this
 * write path. Fail loudly at startup instead of degrading silently.
 */
const getSupabaseAdmin = () => {
    const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!url) {
        throw new Error('[Webhook] Missing SUPABASE_URL / NEXT_PUBLIC_SUPABASE_URL env var.');
    }
    if (!key) {
        throw new Error('[Webhook] Missing SUPABASE_SERVICE_ROLE_KEY env var. The anon key must not be used here.');
    }

    return createClient(url, key, {
        auth: { autoRefreshToken: false, persistSession: false },
    });
};

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
//                         HELPERS
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•

const json = (body: unknown, status = 200): Response =>
    new Response(JSON.stringify(body), {
        status,
        headers: { 'Content-Type': 'application/json' },
    });

/**
 * Normalize a request (either a web Request or a VercelRequest) into the plain
 * `{ headers, query }` shape that PaymentFactory.detectGatewayFromRequest and
 * the gateway verification strategies consume.
 */
function normalizeRequest(req: VercelRequest | Request): {
    headers: Record<string, string>;
    query: Record<string, string>;
} {
    const headers: Record<string, string> = {};
    const headerSource = (req as Request).headers;

    if (typeof (headerSource as Headers | undefined)?.forEach === 'function') {
        (headerSource as Headers).forEach((value, key) => {
            headers[key.toLowerCase()] = value;
        });
    } else if (headerSource) {
        Object.entries(headerSource as unknown as Record<string, unknown>).forEach(([key, value]) => {
            headers[key.toLowerCase()] = Array.isArray(value) ? value.join(',') : String(value ?? '');
        });
    }

    const query: Record<string, string> = {};
    const legacyReq = req as VercelRequest;

    if (legacyReq.query && typeof legacyReq.query === 'object') {
        Object.entries(legacyReq.query).forEach(([key, value]) => {
            query[key] = Array.isArray(value) ? value[0] : String(value ?? '');
        });
    } else {
        try {
            const url = new URL(req.url || 'http://localhost');
            url.searchParams.forEach((value, key) => {
                query[key] = value;
            });
        } catch {
            // Ignore malformed URLs
        }
    }

    return { headers, query };
}

/**
 * Extract the raw request body as a string.
 * - Web API Request: exact raw bytes via `req.text()` (required for Stripe).
 * - VercelRequest: the platform already parsed the body, so best-effort stringify.
 */
async function readRawBody(req: VercelRequest | Request): Promise<string> {
    const asRequest = req as Request;

    if (typeof asRequest.text === 'function') {
        return asRequest.text();
    }

    const body = (req as VercelRequest).body;
    return typeof body === 'string' ? body : JSON.stringify(body ?? {});
}

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
//                         WEBHOOK PROCESSING
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•

type RespondFn = (status: number, body: unknown) => Response | void;

export interface ProcessWebhookOptions {
    /**
     * Pins verification to one gateway. Dedicated routes
     * (/api/webhooks/stripe|paymob|spaceremit) use this so their endpoint can
     * never be verified as — or silently fall back to — another provider.
     */
    forcedGateway?: GatewayName;
    /**
     * Restricts which providers this endpoint may verify, WITHOUT pinning a
     * single account. Used by /api/webhooks/kashier: only Kashier may be
     * verified there, but EG/GLOBAL cross-account routing must still run
     * (a pinned `forcedGateway` would disable it).
     */
    allowedGateways?: GatewayName[];
}

async function processWebhook(
    req: VercelRequest | Request,
    rawBody: string,
    respond: RespondFn,
    options: ProcessWebhookOptions = {}
): Promise<Response | void> {
    try {
        const supabase = getSupabaseAdmin();

        // Detect gateway from request headers/params — or use the pinned one.
        const normalized = normalizeRequest(req);
        let gateway: IPaymentGateway | null = options.forcedGateway
            ? PaymentFactory.getGatewayByName(options.forcedGateway)
            : PaymentFactory.detectGatewayFromRequest(normalized);

        // A dedicated endpoint may also constrain the provider family without
        // pinning one account (Kashier EG/GLOBAL). Out-of-family requests are
        // rejected here, before any signature verification is attempted.
        if (gateway && options.allowedGateways && !options.allowedGateways.includes(gateway.getGatewayName())) {
            console.warn(
                `[Webhook] Rejected ${gateway.getGatewayName()} on an endpoint restricted to ${options.allowedGateways.join(', ')}`
            );
            gateway = null;
        }

        if (!gateway) {
            console.warn('[Webhook] No verifiable gateway signal on the request — rejecting');
            return respond(401, { error: 'Unknown webhook provider' });
        }

        let gatewayName = gateway.getGatewayName();

        console.log(`ðŸ“¥ [Webhook] ${gatewayName} webhook received`);

        // Paymob's verifier reads `req.body` (it validates the HMAC over the
        // callback object). The normalized request only carries headers/query,
        // so attach the exact raw body for verifiers that need it.
        const verifyReq = Object.assign(normalized, { body: rawBody }) as unknown as VercelRequest;

        // Verify the webhook signature (initial attempt)
        let verification = await gateway.verifyWebhook(verifyReq, rawBody);

        // â”€â”€â”€ KASHIER CROSS-ACCOUNT ROUTING â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
        // If initial gateway was KASHIER_EGYPT but merchant ID didn't match,
        // retry with KASHIER_GLOBAL before rejecting.
        if (!options.forcedGateway && !verification.valid && (gatewayName === 'KASHIER_EGYPT' || gatewayName === 'KASHIER_GLOBAL')) {
            // Extract merchantId from payload to route to the correct account

            // PAY-011: Never extract merchantId from rawBody; derive strictly from server env
            const correctGateway = gatewayName === 'KASHIER_EGYPT' ? PaymentFactory.getKashierGlobal() : PaymentFactory.getKashierEgypt();


            if (correctGateway) {

                if (correctGateway && correctGateway.getGatewayName() !== gatewayName) {
                    console.log(`ðŸ”„ [Webhook] Cross-account routing: ${gatewayName} â†’ ${correctGateway.getGatewayName()}`);
                    gateway = correctGateway;
                    gatewayName = gateway.getGatewayName();
                    verification = await gateway.verifyWebhook(verifyReq, rawBody);
                }
            }
        }
        // â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

        if (!verification.valid) {
            console.error(`âŒ [Webhook] ${gatewayName} verification failed:`, verification.errorMessage);
            return respond(401, { error: 'Invalid webhook signature' });
        }

        const invoiceId = verification.invoiceId;

        // ── Phase 5: parse once; persist provider signals (C7) ─────────────────
        // C12: `data.hash` is an internal Kashier integrity field — the handler
        // MUST explicitly NOT attempt to verify it. It is only stored raw.
        let parsedRawPayload: Record<string, unknown> = {};
        try { parsedRawPayload = rawBody.length > 0 ? JSON.parse(rawBody) : {}; } catch { /* ignore */ }

        const providerStatus = verification.providerStatus
            || String(parsedRawPayload.orderStatus ?? parsedRawPayload.status ?? parsedRawPayload.lastStatus ?? '')
            || verification.detailedStatus
            || null;
        const isReplay = verification.replay === true
            || parsedRawPayload.event === 'idempotency'
            || String(parsedRawPayload.orderStatus ?? '').toUpperCase() === 'ORDER_PAID_BEFORE';

        // ── REFUND / VOID / CANCEL / DISPUTE INTERCEPTION (Phase A) ───────────
        // These are NOT payment verdicts. If they reached applyProviderVerdict
        // they would be treated as a failed payment — and, once the invoice is
        // paid/fulfilled, swallowed by the terminal-state guard — so the refund
        // would never be recorded. The refund-domain recorder owns them.
        if (verification.refundKind) {
            const refundEventId = verification.eventId
                || verification.externalReferenceId
                || invoiceId
                || '';
            const refundResult = await ingestRefundEvent(supabase, {
                provider: gatewayName.toLowerCase(),
                kind: verification.refundKind,
                invoiceId: invoiceId || null,
                amountMajor: verification.refundAmount ?? verification.paidAmount ?? null,
                currency: verification.currency || null,
                providerReference: verification.externalReferenceId || null,
                providerEventId: refundEventId,
                providerStatus: providerStatus,
                merchantAccount: verification.merchantId || null,
                rawPayload: parsedRawPayload,
            });

            if (refundResult.code === 'error') {
                console.error(`❌ [Webhook] Refund event could not be recorded: ${refundResult.error}`);
                return respond(500, { error: 'Refund event could not be recorded' });
            }

            return respond(200, {
                status: 'ok',
                message: refundResult.code === 'duplicate'
                    ? 'Duplicate refund event'
                    : refundResult.code === 'recorded'
                        ? 'Refund event recorded'
                        : 'Refund event acknowledged (unlinked)',
                code: refundResult.code,
                refund: refundResult.code === 'recorded'
                    ? {
                        id: refundResult.refundId,
                        status: refundResult.status,
                        intentLinked: refundResult.intentLinked,
                        fullRefund: refundResult.fullRefund,
                        accessRevoked: refundResult.accessRevoked,
                        hasPaidCleared: refundResult.hasPaidCleared,
                    }
                    : undefined,
            });
        }

        // Resolve the invoice's LATEST PaymentIntent try so the webhook can persist
        // the provider verdict on the attempt row and enforce the late-arrival guard.
        let currentIntentId: string | null = null;
        if (invoiceId) {
            const { data: intentRow } = await supabase
                .from('payment_intents')
                .select('id, attempt_number, is_current, status')
                .eq('invoice_id', invoiceId)
                .order('attempt_number', { ascending: false })
                .limit(1)
                .maybeSingle();
            currentIntentId = intentRow?.id || null;
        }

        // â”€â”€â”€ DB-LEVEL WEBHOOK DEDUPLICATION â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
        // Build a stable provider_event_id: for Kashier = transactionId, else externalReferenceId
        const payloadHash = rawBody.length > 0
            ? crypto.createHash('sha256').update(rawBody).digest('hex')
            : null;
        const providerEventId = verification.externalReferenceId
            || (payloadHash ? `fallback:${payloadHash}` : (invoiceId ? `invoice:${invoiceId}` : ''));
        if (!verification.externalReferenceId) {
            console.warn(JSON.stringify({
                event: 'webhook_missing_provider_event_id',
                provider: gatewayName.toLowerCase(),
                invoiceId: invoiceId || null,
                hasPayloadHash: Boolean(payloadHash),
                fallbackProviderEventId: providerEventId || null,
            }));
        }

        if (providerEventId) {
            const { error: dedupError } = await supabase
                .from('webhook_events')
                .insert({
                    provider: gatewayName.toLowerCase(),
                    merchant_account: verification.merchantId || null,
                    provider_event_id: providerEventId,
                    transaction_id: verification.externalReferenceId || null,
                    provider_transaction_id: verification.externalReferenceId || null,
                    provider_status: providerStatus,
                    provider_operation: verification.providerOperation || 'pay',
                    payment_intent_id: currentIntentId,
                    invoice_id: invoiceId || null,
                    event_type: verification.detailedStatus || verification.status || 'unknown',
                    payload_hash: payloadHash,
                    status: 'pending',
                    processing_status: 'pending',
                    raw_payload: parsedRawPayload,
                });

            if (dedupError) {
                if (dedupError.code === '23505') {
                    // This provider event id is already recorded. A row that is
                    // still 'pending'/'failed' means the PREVIOUS attempt never
                    // completed financial settlement (crash, or the fail-closed
                    // §6.3 path). We must RESUME it instead of discarding the
                    // replay as a duplicate — otherwise a partial failure is
                    // permanently unrecoverable.
                    const { data: existingEvent } = await supabase
                        .from('webhook_events')
                        .select('status, processing_status')
                        .eq('provider', gatewayName.toLowerCase())
                        .eq('provider_event_id', providerEventId)
                        .maybeSingle();

                    const resumable = existingEvent
                        && (existingEvent.status === 'failed' || existingEvent.status === 'pending');
                    const priorStatus = String(existingEvent?.status ?? 'unknown');
                    const priorStage = String(existingEvent?.processing_status ?? 'unknown');

                    // Atomic attempt bump via RPC (replaces the invalid rpc('coalesce')).
                    await supabase
                        .rpc('bump_webhook_attempt', {
                            p_provider: gatewayName.toLowerCase(),
                            p_provider_event_id: providerEventId,
                        });

                    if (!resumable) {
                        // Keep exactly one audit row per provider event. The
                        // status stays `processed` (the financial outcome); the
                        // processing stage records that this delivery was a
                        // duplicate, not a second settlement.
                        await supabase
                            .from('webhook_events')
                            .update({
                                processing_status: 'duplicate',
                                updated_at: new Date().toISOString(),
                            })
                            .eq('provider', gatewayName.toLowerCase())
                            .eq('provider_event_id', providerEventId);
                        console.log(`[Webhook] Duplicate event — provider_event_id=${providerEventId} already ${priorStatus}`);
                        return respond(200, { status: 'ok', message: 'Duplicate event' });
                    }

                    console.warn(
                        `♻️ [Webhook] Replaying provider_event_id=${providerEventId} — prior attempt did not settle financially (status=${priorStatus}, ${priorStage}); resuming settlement`
                    );
                } else {
                    // Non-fatal: log but continue processing (dedup is best-effort)
                    console.warn(`[Webhook] webhook_events insert failed (non-fatal):`, dedupError.message);
                }
            }
        }
        // â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

        // â”€â”€â”€ TIMED_OUT / UNKNOWN / UNRESOLVED â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
        // These statuses must NOT trigger fulfillment or permanent failure.
        // Mark as pending reconciliation and return 200 to suppress gateway retries.
        // ── C7 REPLAY GUARD ────────────────────────────────────────────────────
        // Replayed order notifications arrive as `event:"idempotency"` /
        // `ORDER_PAID_BEFORE` (spec §10): acknowledge (200), NO financial mutation.
        if (isReplay) {
            console.log(`♻️ [Webhook] ${gatewayName} replay event (${providerStatus || 'idempotency'}) — acknowledged, no mutation`);
            if (providerEventId) {
                await supabase
                    .from('webhook_events')
                    .update({
                        status: 'duplicate',
                        processing_status: 'replay',
                        processed_at: new Date().toISOString(),
                        updated_at: new Date().toISOString(),
                    })
                    .eq('provider', gatewayName.toLowerCase())
                    .eq('provider_event_id', providerEventId);
            }
            return respond(200, { status: 'ok', message: 'Replay acknowledged — no mutation' });
        }

        const isUnresolved = !verification.status &&
            (verification.detailedStatus === 'TIMED_OUT' ||
             verification.detailedStatus === 'UNKNOWN' ||
             verification.detailedStatus === 'AUTHORIZED' ||
             !verification.detailedStatus);

        if (isUnresolved) {
            console.log(`⏳ [Webhook] Unresolved status (${verification.detailedStatus}) for invoice ${invoiceId} — no action, pending reconciliation`);
            if (invoiceId) {
                await supabase
                    .from('invoices')
                    .update({
                        payment_status: 'unknown',
                        updated_at: new Date().toISOString(),
                    })
                    .eq('id', invoiceId)
                    .in('payment_status', ['pending', 'initiated']);
            }
            // Phase 5: mirror the provider signal onto the current PaymentIntent.
            if (currentIntentId) {
                await supabase
                    .from('payment_intents')
                    .update({
                        status: 'unknown',
                        provider_status: providerStatus,
                        provider_transaction_id: verification.externalReferenceId || null,
                        updated_at: new Date().toISOString(),
                    })
                    .eq('id', currentIntentId);
            }
            // Mark webhook_events record as skipped
            if (providerEventId) {
                await supabase
                    .from('webhook_events')
                    .update({ status: 'skipped', processed_at: new Date().toISOString() })
                    .eq('provider', gatewayName.toLowerCase())
                    .eq('provider_event_id', providerEventId);
            }
            return respond(200, { status: 'ok', message: 'Event acknowledged — pending reconciliation' });
        }
        // â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

        // No actionable status or no invoice tracked â€” acknowledge and exit
        if (!verification.status || !invoiceId) {
            return respond(200, { status: 'ok', message: 'Event acknowledged' });
        }

        // â”€â”€â”€ INVOICE-LEVEL IDEMPOTENCY â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
        // ── Phase 7: SINGLE canonical state path (spec §11) ─────────────────
        // All mutating work — invoice/intent state, profile activation, splits,
        // ledger, entitlement, idempotency + late-arrival quarantine — is
        // delegated to applyProviderVerdict so webhook and reconciliation cron
        // resolve via the SAME code path (never a second posting).
        const fulfillment = await applyProviderVerdict({
            supabase,
            invoiceId,
            gatewayName,
            verdict: {
                status: verification.status as 'success' | 'failed',
                externalReferenceId: verification.externalReferenceId,
                paidAmount: verification.paidAmount,
                currency: verification.currency,
                providerStatus: providerStatus || undefined,
                providerOperation: verification.providerOperation,
            },
            providerEventId,
            currentIntentId,
            providerStatus,
            source: 'webhook',
            rawBody,
        });

        if (fulfillment.code === 'quarantined') {
            return respond(200, { status: 'ok', message: 'Quarantined — late-arrival event, no mutation' });
        }
        if (fulfillment.code === 'already_processed') {
            return respond(200, { status: 'ok', message: 'Already processed' });
        }
        if (fulfillment.code === 'amount_mismatch') {
            return respond(200, { status: 'ok', message: 'Amount mismatch — not activated' });
        }
        if (fulfillment.code === 'financial_failure') {
            // The provider capture is acknowledged, but it is NOT financially
            // settled. `applyProviderVerdict` has already recorded the event as
            // webhook_events.status='failed' with the failing stage in
            // processing_status, and left the invoice reconciler-visible
            // (payment_status='unknown'). Returning 200 stops the gateway from
            // hammering a capture we have durably recorded; a provider replay
            // of the SAME provider_event_id resumes the settlement instead of
            // being discarded as a duplicate.
            console.error(
                `❌ [Webhook] Financial settlement incomplete for ${invoiceId} (${fulfillment.stage}): ${fulfillment.reason}`
            );
            return respond(200, {
                status: 'financial_review',
                code: fulfillment.stage,
                message: 'Capture recorded; §6.3 settlement incomplete — queued for reconciliation',
            });
        }
        if (fulfillment.code === 'unresolved') {
            return respond(200, { status: 'ok', message: 'Event acknowledged' });
        }

        if (fulfillment.code === 'applied' && fulfillment.outcome === 'pending_claim') {
            // The capture IS financially settled (the §6.3 journal is persisted
            // and the invoice is `paid`), but the buyer was a GUEST so product
            // delivery is DEFERRED behind a single-use claim token. This must NOT
            // be reported as a plain success: the order is paid and the product
            // is not yet in the customer's hands.
            console.warn(
                `[Webhook] Guest settlement complete for ${invoiceId}; entitlement pending claim (expires ${fulfillment.expiresAt})`
            );
            return respond(200, {
                status: 'pending_claim',
                delivery: 'deferred',
                message:
                    'Capture settled; guest entitlement deferred pending order claim',
                claimExpiresAt: fulfillment.expiresAt,
            });
        }

        return respond(200, { status: 'ok' });
    } catch (err: unknown) {
        const errorMessage = err instanceof Error ? err.message : 'Unknown error';
        const errorStack = err instanceof Error ? err.stack : undefined;
        console.error(JSON.stringify({
            event: 'webhook_internal_error_acknowledged',
            level: 'error',
            provider: 'unknown',
            message: errorMessage,
            stack: errorStack,
            // 200 is returned to prevent gateway retry storms; event may need reconciliation.
            httpResponse: 200,
        }));
        // Return 200 to prevent gateway retries on server errors
        return respond(200, { error: 'Internal Error', message: errorMessage });
    }
}

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
//                         HANDLER (Dual-mode)
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•

export default async function handler(
    req: VercelRequest | Request,
    res?: VercelResponse,
    options: ProcessWebhookOptions = {}
): Promise<Response | void> {
    const isWebHandler = !res;

    const respond: RespondFn = isWebHandler
        ? (status, body) => json(body, status)
        : (status, body) => {
              res!.status(status).json(body);
          };

    // Only accept POST
    if (req.method !== 'POST') {
        return respond(405, { error: 'Method not allowed' });
    }

    const rawBody = await readRawBody(req);
    return processWebhook(req, rawBody, respond, options);
}
