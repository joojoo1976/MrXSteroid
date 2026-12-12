/**
 * ╔══════════════════════════════════════════════════════════════════════════╗
 * ║  🚀 MR. X STEROID - ENTERPRISE PAYMENT SERVICE                           ║
 * ║  SpaceRemit Gateway Integration (Redirect Flow)                          ║
 * ║  Refactored for Stability and Configuration Safety                       ║
 * ╚══════════════════════════════════════════════════════════════════════════╝
 */

import { supabase } from './supabase';
import { errorHandler } from './error-handler';
import { loggers } from './logger';
import { env } from '../../config/env';
import {
    PaymentInitPayload,
    PaymentSession,
    PaymentStatus,
    PaymentResult
} from '@/shared/types/payment';

// ═══════════════════════════════════════════════════════════════════════════
//                          MULTI-GATEWAY INVOICE API
// ═══════════════════════════════════════════════════════════════════════════

export interface ClientPaymentLeg {
    id: string;
    legIndex: number;
    legType: 'merchandise' | 'service' | 'standard';
    provider: 'kashier' | 'fourthwall' | 'instapay' | 'stripe' | 'manual';
    amount: number;
    currency: string;
    status: string;
    isPayable?: boolean;
    sessionUrl: string | null;
    providerReference?: string | null;
}

export interface CheckoutStatusResult {
    success: boolean;
    invoiceId?: string;
    paymentStatus?: string;
    amount?: number;
    currency?: string;
    isMultiLeg?: boolean;
    isCompleted?: boolean;
    canFulfill?: boolean;
    legs?: ClientPaymentLeg[];
    nextPendingLeg?: ClientPaymentLeg | null;
    error?: string;
}

export interface CreateInvoiceRequest {
    userId: string;
    tierId: string;
    amount: number;
    currency: string;
    country: string;
    email: string;
    fullName: string;
    locale?: 'ar' | 'en';
    paymentMethod?: string;
    integrationId?: number | string;
    phoneNumber?: string;
    quantity?: number;
    shippingCost?: number;
    discount?: number;
    lines?: Array<{
        kind: 'product' | 'addon' | 'consultation';
        tierId: 'digital' | 'bundle' | 'coaching' | 'coaching_plus' | 'bundle_plus' | 'digital_plus' | 'pdf' | 'paperback';
        quantity?: number;
    }>;
    metadata?: Record<string, unknown>;
    /** v5.1 §12 checkout idempotency key — sent as the `Idempotency-Key` header. */
    idempotencyKey?: string;
}

export interface CreateInvoiceResponse {
    success: boolean;
    invoiceId?: string;
    redirectUrl?: string;
    sessionUrl?: string;
    clientSecret?: string;
    gateway?: string;
    isMultiLeg?: boolean;
    paymentLegs?: ClientPaymentLeg[];
    resumeToken?: string;
    error?: string;
    details?: Record<string, string[]>;
}

// ═══════════════════════════════════════════════════════════════════════════
//                          PAYMENT SERVICE CLASS
// ═══════════════════════════════════════════════════════════════════════════

class PaymentService {
    private static instance: PaymentService;
    private pendingTransactions: Map<string, NodeJS.Timeout> = new Map();

    private constructor() {
        if (!env.SPACEREMIT_PUBLIC_KEY) {
            loggers.payment.warn('SpaceRemit Public Key not configured');
        }
    }

    /**
     * Singleton Pattern - Get Service Instance
     */
    public static getInstance(): PaymentService {
        if (!PaymentService.instance) {
            PaymentService.instance = new PaymentService();
        }
        return PaymentService.instance;
    }

    /**
     * Generate Unique Transaction Reference
     */
    private generateTransactionId(): string {
        const timestamp = Date.now().toString(36);
        const random = Math.random().toString(36).substring(2, 10);
        return `mrx_${timestamp}_${random}`.toUpperCase();
    }

    /**
     * Create Payment Record in Database
     */
    private async createPaymentRecord(payload: PaymentInitPayload, transactionId: string): Promise<PaymentResult<{ paymentId: string }>> {
        try {
            const insertPayload: Record<string, unknown> = {
                transaction_id: transactionId,
                user_id: payload.userId || null,
                order_id: payload.orderId,
                amount: payload.amount,
                currency: payload.currency,
                status: 'pending' as const,
                product_id: payload.productId,
                product_name: payload.productName,
                customer_email: payload.email,
                customer_name: payload.customerName,
                metadata: JSON.parse(JSON.stringify(payload.metadata || {}))
            };

            let { data, error } = await supabase
                .from('payments')
                .insert(insertPayload)
                .select('id')
                .single();

            // Retry logic for currency column
            if (error && (error.message.includes('currency') || error.code === '42703')) {
                loggers.payment.warn('Currency column missing, retrying without currency...');
                delete insertPayload.currency;
                const retry = await supabase
                    .from('payments')
                    .insert(insertPayload)
                    .select('id')
                    .single();
                data = retry.data;
                error = retry.error;
            }

            if (error) throw error;
            if (!data) throw new Error('Payment record created without an id');

            return { success: true, data: { paymentId: data.id } };
        } catch (error) {
            errorHandler.handle(error, 'PaymentService.createPaymentRecord');
            return {
                success: false,
                error: {
                    code: 'DB_INSERT_FAILED',
                    message: 'Failed to create payment record',
                    messageAr: 'فشل في إنشاء سجل الدفع'
                }
            };
        }
    }

    /**
     * 🆕 Create Invoice via Multi-Gateway Strategy Pattern API
     * 
     * Calls /api/payments/create-invoice which uses the PaymentFactory
     * to route to the correct gateway (SpaceRemit, Paymob, or Stripe)
     * based on the customer's country.
     */
    public async createInvoice(request: CreateInvoiceRequest): Promise<CreateInvoiceResponse> {
        try {
            loggers.payment.info('Creating invoice via gateway API', {
                tierId: request.tierId,
                country: request.country,
                email: request.email,
            });

            // Kashier checkout uses the Phase 4 PRIMARY Payment Session endpoint;
            // all other methods keep the legacy multi-gateway create-invoice API.
            const isKashier = request.paymentMethod === 'kashier';
            const endpoint = isKashier ? '/api/checkout/kashier/session' : '/api/payments/create-invoice';

            const headers: Record<string, string> = { 'Content-Type': 'application/json' };
            if (isKashier && request.idempotencyKey) {
                headers['Idempotency-Key'] = request.idempotencyKey;
            }

            const requestBody = isKashier
                ? {
                    tierId: request.tierId,
                    email: request.email,
                    fullName: request.fullName,
                    country: request.country,
                    userId: request.userId,
                    locale: request.locale,
                    quantity: request.quantity,
                    shippingProviderId: request.metadata?.shippingProviderId,
                    shippingCost: request.shippingCost,
                    promoCode: request.metadata?.promoCode,
                    phoneNumber: request.phoneNumber,
                    shippingAddress: request.metadata?.address
                        ? {
                            address: request.metadata.address,
                            city: request.metadata.city,
                            zipCode: request.metadata.zipCode,
                            phone: request.phoneNumber,
                        }
                        : undefined,
                    lines: request.lines,
                    metadata: request.metadata,
                    idempotencyKey: request.idempotencyKey,
                }
                : request;

            const response = await fetch(endpoint, {
                method: 'POST',
                headers,
                body: JSON.stringify(requestBody),
            });
            // Safe JSON parsing — handle non-JSON error responses (e.g., HTML 500 error pages)
            let data: Record<string, unknown>;
            const responseClone = response.clone();
            try {
                data = await response.json();
            } catch {
                const rawText = await responseClone.text().catch(() => `HTTP ${response.status}`);
                loggers.payment.error('Server returned non-JSON response', { status: response.status, rawText });
                return {
                    success: false,
                    error: response.status >= 500 
                        ? 'حدث خطأ مؤقت في الاتصال ببوابة الدفع. يرجى المحاولة مرة أخرى أو اختيار وسيلة دفع أخرى.'
                        : `حدث خطأ أثناء معالجة الطلب (${response.status})`,
                };
            }

            if (!response.ok || !data.success) {
                loggers.payment.error('Invoice creation failed', data);
                return {
                    success: false,
                    error: (data.error || data.message || 'Invoice creation failed') as string,
                    details: data.details as Record<string, string[]>,
                };
            }

            const redirectUrl = (data.redirectUrl || data.sessionUrl) as string | undefined;
            const sessionUrl = (data.sessionUrl || data.redirectUrl) as string | undefined;

            loggers.payment.info('Invoice created successfully', {
                invoiceId: data.invoiceId,
                gateway: data.gateway,
                redirectUrl,
                sessionUrl,
                isMultiLeg: Boolean(data.isMultiLeg),
                hasClientSecret: !!data.clientSecret,
            });

            return {
                success: true,
                invoiceId: data.invoiceId as string | undefined,
                redirectUrl,
                sessionUrl,
                clientSecret: data.clientSecret as string | undefined,
                gateway: data.gateway as string | undefined,
                isMultiLeg: Boolean(data.isMultiLeg),
                paymentLegs: (data.paymentLegs as ClientPaymentLeg[]) || [],
                resumeToken: data.resumeToken as string | undefined,
            };
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Unknown error';
            errorHandler.handle(error, 'PaymentService.createInvoice');
            loggers.payment.error('createInvoice failed', { error: message });
            return { success: false, error: message };
        }
    }

    /**
     * Creates ONE combined invoice for a multi-line cart and opens the
     * region-appropriate payment session (Kashier inside Egypt, Fourthwall /
     * multi-leg outside it). The server re-prices every line; no amount from
     * the browser is used as an accounting input.
     */
    public async createCombinedCheckout(request: {
        email: string;
        fullName: string;
        country: string;
        userId?: string;
        locale?: 'ar' | 'en';
        phoneNumber?: string;
        shippingProviderId?: string;
        promoCode?: string;
        shippingAddress?: { address?: string; city?: string; zipCode?: string; phone?: string };
        lines: Array<{ kind: 'product' | 'addon' | 'consultation'; tierId: string; quantity?: number }>;
        metadata?: Record<string, unknown>;
        idempotencyKey?: string;
    }): Promise<CreateInvoiceResponse> {
        try {
            const headers: Record<string, string> = { 'Content-Type': 'application/json' };
            if (request.idempotencyKey) headers['Idempotency-Key'] = request.idempotencyKey;

            const firstProduct = request.lines.find((line) => line.kind === 'product');
            const response = await fetch('/api/checkout/kashier/session', {
                method: 'POST',
                headers,
                body: JSON.stringify({
                    // The route requires a primary tier; the full line set is authoritative.
                    tierId: firstProduct?.tierId || 'digital',
                    email: request.email,
                    fullName: request.fullName,
                    country: request.country,
                    userId: request.userId,
                    locale: request.locale,
                    phoneNumber: request.phoneNumber,
                    shippingProviderId: request.shippingProviderId,
                    promoCode: request.promoCode,
                    shippingAddress: request.shippingAddress,
                    lines: request.lines,
                    metadata: request.metadata,
                    idempotencyKey: request.idempotencyKey,
                }),
            });

            let data: Record<string, unknown>;
            try {
                data = await response.json();
            } catch {
                return { success: false, error: `Checkout failed (${response.status})` };
            }

            if (!response.ok || !data.success) {
                return {
                    success: false,
                    error: (data.error || 'Checkout failed') as string,
                    details: data.details as Record<string, string[]>,
                };
            }

            return {
                success: true,
                invoiceId: data.invoiceId as string | undefined,
                redirectUrl: (data.redirectUrl || data.sessionUrl) as string | undefined,
                sessionUrl: (data.sessionUrl || data.redirectUrl) as string | undefined,
                gateway: data.gateway as string | undefined,
                isMultiLeg: Boolean(data.isMultiLeg),
                paymentLegs: (data.paymentLegs as ClientPaymentLeg[]) || [],
                resumeToken: data.resumeToken as string | undefined,
            };
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Unknown error';
            errorHandler.handle(error, 'PaymentService.createCombinedCheckout');
            return { success: false, error: message };
        }
    }

    /**
     * Checks the authoritative multi-leg settlement status of an invoice.
     * Supports secure guest token and authenticated Bearer authorization (P0).
     */
    public async getCheckoutStatus(
        invoiceId: string,
        options?: { resumeToken?: string }
    ): Promise<CheckoutStatusResult> {
        try {
            if (!invoiceId) {
                return { success: false, error: 'Invoice ID is required' };
            }

            const headers: Record<string, string> = { 'Content-Type': 'application/json' };
            if (options?.resumeToken) {
                headers['x-resume-token'] = options.resumeToken;
            }

            // Attach user token if authenticated
            try {
                if (typeof window !== 'undefined' && supabase?.auth?.getSession) {
                    const { data: { session } } = await supabase.auth.getSession();
                    if (session?.access_token) {
                        headers['Authorization'] = `Bearer ${session.access_token}`;
                    }
                }
            } catch {
                // Ignore auth lookup failure
            }

            const url = `/api/checkout/status?invoiceId=${encodeURIComponent(invoiceId)}`;

            const response = await fetch(url, {
                method: 'GET',
                headers,
            });

            if (!response.ok) {
                const errData = await response.json().catch(() => null);
                return {
                    success: false,
                    error: errData?.error || `Failed to fetch checkout status (${response.status})`
                };
            }

            const data = await response.json();
            return {
                success: Boolean(data.success),
                invoiceId: data.invoiceId,
                paymentStatus: data.paymentStatus,
                amount: data.amount,
                currency: data.currency,
                isMultiLeg: Boolean(data.isMultiLeg),
                isCompleted: data.isCompleted === true || data.paymentStatus === 'paid',
                canFulfill: Boolean(data.canFulfill),
                legs: (data.legs as ClientPaymentLeg[]) || [],
                nextPendingLeg: data.nextPendingLeg || null,
                error: data.error,
            };
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Unknown error';
            loggers.payment.error('getCheckoutStatus error', { error: message });
            return { success: false, error: message };
        }
    }

    /**
     * InstaPay manual payment submission.
     *
     * Submits the customer's receipt file + order data to the canonical
     * manual-review checkout endpoint (/api/checkout/instapay) which creates
     * an Order + PaymentReceipt and queues it for admin verification.
     * Multipart FormData is required (file + JSON `data` field).
     */
    public async submitInstaPay(input: {
        receipt: File;
        data: Record<string, unknown>;
        idempotencyKey?: string;
    }): Promise<{
        success: boolean;
        orderId?: string;
        orderRef?: string;
        receiptId?: string;
        status?: string;
        error?: string;
    }> {
        try {
            const formData = new FormData();
            formData.append('receipt', input.receipt);
            formData.append(
                'data',
                JSON.stringify({
                    ...input.data,
                    idempotencyKey: input.idempotencyKey,
                })
            );

            const headers: Record<string, string> = {};
            if (input.idempotencyKey) headers['Idempotency-Key'] = input.idempotencyKey;

            const response = await fetch('/api/checkout/instapay', {
                method: 'POST',
                headers,
                body: formData,
            });

            let data: Record<string, unknown>;
            const responseClone = response.clone();
            try {
                data = await response.json();
            } catch {
                const rawText = await responseClone.text().catch(() => `HTTP ${response.status}`);
                loggers.payment.error('InstaPay submission returned non-JSON response', { status: response.status, rawText });
                return {
                    success: false,
                    error: 'حدث خطأ مؤقت أثناء تسجيل طلبك. يرجى المحاولة مرة أخرى.',
                };
            }

            if (!response.ok || data.success === false) {
                loggers.payment.error('InstaPay submission failed', data);
                return {
                    success: false,
                    error: (data.error || data.message || 'InstaPay submission failed') as string,
                };
            }

            return {
                success: true,
                orderId: data.orderId as string | undefined,
                orderRef: data.orderRef as string | undefined,
                receiptId: data.receiptId as string | undefined,
                status: data.status as string | undefined,
            };
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Unknown error';
            errorHandler.handle(error, 'PaymentService.submitInstaPay');
            loggers.payment.error('submitInstaPay failed', { error: message });
            return { success: false, error: message };
        }
    }

    /**
     * @deprecated Use createInvoice() instead — this method is SpaceRemit-only.
     * Kept for backward compatibility during migration.
     * 
     * Initiate Payment Transaction (Redirect Flow)
     */
    public async initiatePayment(payload: PaymentInitPayload): Promise<PaymentResult<PaymentSession>> {
        // 1. Validate Public Key Format FIRST
        const publicKey = env.SPACEREMIT_PUBLIC_KEY;

        // Debug logging (only in development via logger)
        loggers.payment.debug('Initiating payment', {
            hasPublicKey: !!publicKey,
            keyLength: publicKey?.length,
            keyPrefix: publicKey?.substring(0, 4)
        });

        if (!publicKey) {
            loggers.payment.error('SpaceRemit Public Key is not configured');
            return {
                success: false,
                error: {
                    code: 'MISSING_PUBLIC_KEY',
                    message: 'Payment gateway is not configured. Please contact support.',
                    messageAr: 'بوابة الدفع غير مُكوَّنة. يرجى الاتصال بالدعم.'
                }
            };
        }

        // Validate key format - SpaceRemit keys can start with pk, pk_, sb, or sb_
        // The key format is flexible to accommodate different SpaceRemit key formats
        // Note: 'sk' prefix is for secret keys and should NOT be used client-side
        const isValidFormat = publicKey.length >= 20 && (
            publicKey.startsWith('pk') ||
            publicKey.startsWith('sb')
        );
        if (!isValidFormat) {
            loggers.payment.error('Invalid SpaceRemit Public Key format', {
                keyLength: publicKey.length,
                keyPrefix: publicKey.substring(0, 4)
            });
            return {
                success: false,
                error: {
                    code: 'INVALID_PUBLIC_KEY_FORMAT',
                    message: 'Invalid payment gateway configuration. Key format is invalid.',
                    messageAr: 'تكوين بوابة الدفع غير صالح. تنسيق المفتاح غير صحيح.'
                }
            };
        }

        loggers.payment.debug('Public key validation passed');

        // 2. Create payment record in database
        const transactionId = this.generateTransactionId();
        loggers.payment.debug('Creating payment record', { transactionId });

        const recordResult = await this.createPaymentRecord(payload, transactionId);

        if (!recordResult.success) {
            // When success is false, we know error exists
            const failedResult = recordResult as { success: false; error: { code: string; message: string; messageAr?: string } };
            const errorMsg = failedResult.error?.messageAr || failedResult.error?.message || 'Failed to create payment record';
            loggers.payment.error('Failed to create payment record', { error: errorMsg });
            return recordResult as PaymentResult<PaymentSession>;
        }

        loggers.payment.info('Payment record created', { transactionId });

        try {
            // 3. Build Redirect URL
            const origin = typeof window !== 'undefined' ? window.location.origin : '';
            const checkoutParams = new URLSearchParams({
                k: env.SPACEREMIT_PUBLIC_KEY ?? '',
                amount: payload.amount.toString(),
                currency: payload.currency,
                way: 'card', // Required by SpaceRemit
                notes: `Order #${payload.orderId}`,
                email: payload.email,
                customer_email: payload.email,
                customer_name: payload.customerName,
                reference_id: transactionId,
                product_name: payload.productName,
                success_url: `${origin}/success?txn=${transactionId}`,
                cancel_url: `${origin}/cancel?txn=${transactionId}`,
            });

            const checkoutUrl = `${env.SPACEREMIT_API_URL.replace('/api/v2', '')}/apipay-v2/?${checkoutParams.toString()}`;

            loggers.payment.info('Redirecting to SpaceRemit', {
                transactionId,
                amount: payload.amount,
                checkoutUrl
            });

            console.log('🔗 SpaceRemit Checkout URL:', checkoutUrl);
            console.log('📦 Transaction ID:', transactionId);

            // 3. Start Polling (in case user comes back to this tab or opens new one)
            this.startTransactionPolling(transactionId, payload.userId);

            // 4. Redirect with a small delay to allow state update
            setTimeout(() => {
                console.log('🚀 Redirecting to SpaceRemit...');
                window.location.href = checkoutUrl;
            }, 500);

            return {
                success: true,
                data: {
                    sessionId: transactionId,
                    checkoutUrl: checkoutUrl,
                    transactionId: transactionId,
                    expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString()
                }
            };
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            errorHandler.handle(error, 'PaymentService.initiatePayment');

            loggers.payment.error('Payment initiation failed', {
                error: errorMessage,
                transactionId,
                payload: {
                    amount: payload.amount,
                    currency: payload.currency,
                    email: payload.email,
                    productId: payload.productId
                }
            });

            return {
                success: false,
                error: {
                    code: 'PAYMENT_INIT_FAILED',
                    message: `Payment gateway error: ${errorMessage}`,
                    messageAr: `خطأ في بوابة الدفع: ${errorMessage}`
                }
            };
        }
    }

    /**
     * Start polling for transaction status
     */
    private startTransactionPolling(transactionId: string, userId?: string) {
        this.stopTransactionPolling(transactionId);
        let attempts = 0;
        const maxAttempts = 60;

        const interval = setInterval(async () => {
            attempts++;
            if (attempts >= maxAttempts) {
                this.stopTransactionPolling(transactionId);
                return;
            }

            const status = await this.checkTransactionStatus(transactionId);
            if (status.success && status.data.status !== 'pending') {
                this.stopTransactionPolling(transactionId);

                // Dispatch event
                window.dispatchEvent(new CustomEvent('paymentStatusChanged', {
                    detail: { transactionId, status: status.data.status, userId }
                }));
            }
        }, 5000);

        this.pendingTransactions.set(transactionId, interval);
    }

    private stopTransactionPolling(transactionId: string) {
        const interval = this.pendingTransactions.get(transactionId);
        if (interval) {
            clearInterval(interval);
            this.pendingTransactions.delete(transactionId);
        }
    }

    /**
     * Check Transaction Status
     */
    public async checkTransactionStatus(transactionId: string): Promise<PaymentResult<PaymentStatus>> {
        try {
            const { data, error } = await supabase
                .from('payments')
                .select('*')
                .eq('transaction_id', transactionId)
                .single();

            if (error) throw error;

            return {
                success: true,
                data: {
                    transactionId: data.transaction_id,
                    status: data.status as PaymentStatus['status'],
                    amount: data.amount,
                    currency: data.currency,
                    paidAt: data.updated_at,
                    failureReason: data.error_message
                }
            };
        } catch {
            return {
                success: false,
                error: {
                    code: 'STATUS_CHECK_FAILED',
                    message: 'Status check failed',
                    messageAr: 'فشل التحقق من الحالة'
                }
            };
        }
    }
}

export const paymentService = PaymentService.getInstance();
export default PaymentService;
