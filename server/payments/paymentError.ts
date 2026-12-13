import { randomUUID } from 'crypto';

/**
 * One user-facing payment error shape.
 *
 * The checkout must never show a raw server string (`Internal server error`,
 * `Missing SUPABASE_SERVICE_ROLE_KEY`, a gateway stack trace) to a shopper.
 * Every failure is classified, logged once with a short reference, and answered
 * with a calm localized message plus that reference. The reference is the only
 * thing support needs; the details stay in the server log.
 */

export type PaymentErrorKind = 'config' | 'global' | 'shipping' | 'validation' | 'gateway';

export interface PaymentErrorBody {
    success: false;
    code: string;
    error: string;
    reference: string;
}

export interface PaymentErrorResult {
    status: number;
    body: PaymentErrorBody;
}

const CODES: Record<PaymentErrorKind, string> = {
    config: 'PAYMENT_UNAVAILABLE',
    global: 'GLOBAL_CHECKOUT_UNAVAILABLE',
    shipping: 'SHIPPING_UNAVAILABLE',
    validation: 'CHECKOUT_INVALID',
    gateway: 'GATEWAY_UNAVAILABLE',
};

const MESSAGES = {
    config: {
        ar: 'الدفع غير متاح مؤقتًا. حاول مرة أخرى بعد قليل.',
        en: 'Payment is temporarily unavailable. Please try again shortly.',
    },
    global: {
        ar: 'الدفع الدولي غير متاح مؤقتًا. حاول مرة أخرى بعد قليل.',
        en: 'Global checkout is temporarily unavailable. Please try again shortly.',
    },
    shipping: {
        ar: 'تعذّر حساب الشحن لهذا العنوان. راجع العنوان وحاول مرة أخرى.',
        en: 'We could not calculate shipping for this address. Check the address and try again.',
    },
    validation: {
        ar: 'راجع بيانات الطلب والعنوان ثم حاول مرة أخرى.',
        en: 'Please review your order and address, then try again.',
    },
    gateway: {
        ar: 'تعذّر الاتصال ببوابة الدفع. حاول مرة أخرى بعد قليل.',
        en: 'We could not reach the payment gateway. Please try again shortly.',
    },
} as const;

export function newPaymentReference(): string {
    return `MRX-${randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase()}`;
}

function errorText(error: unknown): string {
    if (error instanceof Error) return `${error.name}: ${error.message}`;
    return String(error ?? 'unknown');
}

export function classifyPaymentError(error: unknown): PaymentErrorKind {
    const text = errorText(error);

    if (/fourthwall/i.test(text) && /(unavailable|not configured|missing|failed|token)/i.test(text)) {
        return 'global';
    }

    if (
        /SUPABASE_SERVICE_ROLE_KEY|SUPABASE_URL|KASHIER_[A-Z_]+|FOURTHWALL_[A-Z_]+|SHIPPO_|DHL_|BOSTA_/i.test(text) ||
        /not configured|missing .*key|environment variable|credentials? (are|is) not/i.test(text)
    ) {
        return 'config';
    }
    if (/shipping/i.test(text) && /(unavailable|not available|not configured|invalid|provider)/i.test(text)) {
        return 'shipping';
    }
    if (/validation|invalid|required|address|city|quantity|cart|promo|unsupported|must be/i.test(text)) {
        return 'validation';
    }
    return 'gateway';
}

/**
 * Build the response for an unexpected checkout failure and log the real cause
 * once, under the same reference the shopper sees.
 */
export function toPaymentError(
    error: unknown,
    options: { locale?: string | null; scope: string; kind?: PaymentErrorKind }
): PaymentErrorResult {
    const reference = newPaymentReference();
    const kind = options.kind ?? classifyPaymentError(error);
    const isAr = (options.locale || 'ar').toLowerCase().startsWith('ar');

    console.error(`[checkout][${reference}] ${options.scope}: ${errorText(error)}`);

    const message = MESSAGES[kind][isAr ? 'ar' : 'en'];
    const suffix = isAr ? ` المرجع: ${reference}` : ` Reference: ${reference}`;

    return {
        status: kind === 'config' || kind === 'global' ? 503 : kind === 'gateway' ? 502 : 400,
        body: {
            success: false,
            code: CODES[kind],
            error: `${message}${suffix}`,
            reference,
        },
    };
}

/** True when a string is a raw server error that must never reach a shopper. */
export function isUnsafeUserFacingError(message: string | undefined | null): boolean {
    if (!message) return false;
    return /internal server error|missing .*key|supabase_service_role|stack trace|ECONN|at .*\(.*:\d+:\d+\)/i.test(message);
}
