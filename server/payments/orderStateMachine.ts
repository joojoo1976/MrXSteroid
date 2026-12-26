/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  server/payments/orderStateMachine.ts — Order State Machine & Split Planner
 *
 *  States:
 *    DRAFT → LOCKED → PAYMENT_PENDING → PAID → FULFILLED
 *    Side/terminal: EXPIRED | FAILED | REFUNDED | DISPUTED
 *
 *  Split-gateway rule (§6, Option A):
 *    One `parent_order_ref` visible to buyer & support; one `child_order` per
 *    gateway with unique `child_ref` used in gateway webhooks & refunds.
 *    Two parallel payment windows are forbidden.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import type { RebuildCurrency, RebuildSku } from './minorUnits';

export type OrderState =
    | 'DRAFT'
    | 'LOCKED'
    | 'PAYMENT_PENDING'
    | 'PAID'
    | 'FULFILLED'
    | 'EXPIRED'
    | 'FAILED'
    | 'REFUNDED'
    | 'DISPUTED';

export type TransitionActor = 'system' | 'buyer' | 'webhook' | 'admin' | 'reconciler';

export interface TransitionRule {
    from: OrderState;
    to: OrderState;
    actors: TransitionActor[];
    event: string;
}

export const ALLOWED_TRANSITIONS: Readonly<Record<OrderState, ReadonlyArray<OrderState>>> = {
    DRAFT: ['LOCKED', 'EXPIRED', 'FAILED'],
    LOCKED: ['PAYMENT_PENDING', 'EXPIRED', 'FAILED'],
    PAYMENT_PENDING: ['PAID', 'EXPIRED', 'FAILED', 'DISPUTED'],
    PAID: ['FULFILLED', 'REFUNDED', 'DISPUTED'],
    FULFILLED: ['REFUNDED', 'DISPUTED'],
    DISPUTED: ['PAID', 'REFUNDED'],
    EXPIRED: [],
    FAILED: [],
    REFUNDED: [],
};

export const TRANSITION_EVENTS: Readonly<Record<string, string>> = {
    'DRAFT->LOCKED': 'order.locked',
    'LOCKED->PAYMENT_PENDING': 'order.payment_pending',
    'PAYMENT_PENDING->PAID': 'order.paid',
    'PAID->FULFILLED': 'order.fulfilled',
    'DRAFT->EXPIRED': 'order.expired',
    'LOCKED->EXPIRED': 'order.expired',
    'PAYMENT_PENDING->EXPIRED': 'order.expired',
    'DRAFT->FAILED': 'order.failed',
    'LOCKED->FAILED': 'order.failed',
    'PAYMENT_PENDING->FAILED': 'order.failed',
    'PAYMENT_PENDING->DISPUTED': 'order.disputed',
    'PAID->DISPUTED': 'order.disputed',
    'FULFILLED->DISPUTED': 'order.disputed',
    'PAID->REFUNDED': 'order.refunded',
    'FULFILLED->REFUNDED': 'order.refunded',
    'DISPUTED->PAID': 'order.dispute_won',
    'DISPUTED->REFUNDED': 'order.dispute_lost_refunded',
};

export class InvalidOrderTransitionError extends Error {
    constructor(from: OrderState, to: OrderState) {
        super(`Invalid order state transition: ${from} -> ${to}`);
        this.name = 'InvalidOrderTransitionError';
    }
}

export function canTransition(from: OrderState, to: OrderState): boolean {
    if (from === to) return true;
    return ALLOWED_TRANSITIONS[from].includes(to);
}

export function transitionOrderState(
    from: OrderState,
    to: OrderState,
    actor: TransitionActor,
): { nextState: OrderState; event: string; actor: TransitionActor } {
    if (!canTransition(from, to)) {
        throw new InvalidOrderTransitionError(from, to);
    }
    const event = from === to ? 'order.noop' : (TRANSITION_EVENTS[`${from}->${to}`] ?? 'order.state_changed');
    return { nextState: to, event, actor };
}

export type ChildGateway = 'kashier' | 'fourthwall' | 'instapay';

export interface SplitLineItem {
    sku: RebuildSku;
    quantity: number;
    gateway: ChildGateway;
}

export interface SplitChildPlan {
    childRef: string;
    gateway: ChildGateway;
    currency: RebuildCurrency;
    labelAr: string;
    labelEn: string;
    items: Array<{ sku: RebuildSku; quantity: number }>;
    /** Only one payment window may be open at a time (sequential gate). */
    sequence: number;
}

export interface SplitDecision {
    parentOrderRef: string;
    isSplit: boolean;
    strategy: 'single_gateway' | 'option_a_sequential_children';
    explanationAr: string;
    explanationEn: string;
    children: SplitChildPlan[];
}

/**
 * Split-gateway decision gate (§6).
 * - Inside Egypt (`EG`): single Kashier OR InstaPay child invoice in EGP.
 * - Outside Egypt (`GLOBAL`): Fourthwall books + Kashier coaching/consultation
 *   NEVER share one gateway invoice or open two parallel windows. Option (a)
 *   creates two child orders under ONE `parent_order_ref`, paid sequentially.
 */
export function planSplitOrders(params: {
    parentOrderRef: string;
    region: 'EG' | 'GLOBAL';
    egyptMethod?: 'kashier' | 'instapay';
    items: Array<{ sku: RebuildSku; quantity: number }>;
}): SplitDecision {
    if (params.items.length === 0) {
        throw new Error('Cannot plan orders for an empty cart.');
    }

    if (params.region === 'EG') {
        const gw: ChildGateway = params.egyptMethod === 'instapay' ? 'instapay' : 'kashier';
        return {
            parentOrderRef: params.parentOrderRef,
            isSplit: false,
            strategy: 'single_gateway',
            explanationAr: 'جميع البنود داخل مصر تُحصّل في فاتورة واحدة وبوابة دفع واحدة.',
            explanationEn: 'All Egypt items are billed in one invoice on a single gateway.',
            children: [
                {
                    childRef: `${params.parentOrderRef}-C1`,
                    gateway: gw,
                    currency: 'EGP',
                    labelAr: gw === 'instapay' ? 'الدفع عبر إنستاباي' : 'الدفع عبر كاشير',
                    labelEn: gw === 'instapay' ? 'Pay via InstaPay' : 'Pay via Kashier',
                    items: params.items,
                    sequence: 1,
                },
            ],
        };
    }

    const fwItems = params.items.filter((i) => i.sku === 'digital' || i.sku === 'bundle' || i.sku === 'coaching');
    const kashierItems = params.items.filter((i) => i.sku === 'coaching_addon' || i.sku === 'consultation');

    if (fwItems.length > 0 && kashierItems.length > 0) {
        return {
            parentOrderRef: params.parentOrderRef,
            isSplit: true,
            strategy: 'option_a_sequential_children',
            explanationAr:
                'طلبك يحتوي على الكتاب العالمي (يُشحن من متجرنا الدولي Fourthwall) وخدمة تدريب أو استشارة (تُحصّل عبر بوابة Kashier). لذلك قسمنا الدفع إلى خطوتين واضحتين تحت رقم طلب واحد دون فتح نافذتي دفع معاً.',
            explanationEn:
                'Your global book ships from our international store (Fourthwall), while coaching/consultation is billed through our local processor (Kashier). We split payment into two clear sequential steps under one order reference.',
            children: [
                {
                    childRef: `${params.parentOrderRef}-FW`,
                    gateway: 'fourthwall',
                    currency: 'USD',
                    labelAr: 'الخطوة ١: الكتاب والمنتجات الرقمية (Fourthwall)',
                    labelEn: 'Step 1: Books & Digital Products (Fourthwall)',
                    items: fwItems,
                    sequence: 1,
                },
                {
                    childRef: `${params.parentOrderRef}-KS`,
                    gateway: 'kashier',
                    currency: 'USD',
                    labelAr: 'الخطوة ٢: التدريب والاستشارة (Kashier)',
                    labelEn: 'Step 2: Coaching & Consultation (Kashier)',
                    items: kashierItems,
                    sequence: 2,
                },
            ],
        };
    }

    const onlyGw: ChildGateway = fwItems.length > 0 ? 'fourthwall' : 'kashier';
    return {
        parentOrderRef: params.parentOrderRef,
        isSplit: false,
        strategy: 'single_gateway',
        explanationAr:
            onlyGw === 'fourthwall'
                ? 'جميع المنتجات الدولية تُحصّل عبر متجرنا الدولي Fourthwall.'
                : 'الخدمة المختارة تُحصّل عبر بوابة Kashier بالدولار.',
        explanationEn:
            onlyGw === 'fourthwall'
                ? 'All global products are billed via Fourthwall.'
                : 'Selected service is billed via Kashier in USD.',
        children: [
            {
                childRef: `${params.parentOrderRef}-C1`,
                gateway: onlyGw,
                currency: 'USD',
                labelAr: onlyGw === 'fourthwall' ? 'الدفع عبر Fourthwall' : 'الدفع عبر Kashier',
                labelEn: onlyGw === 'fourthwall' ? 'Pay via Fourthwall' : 'Pay via Kashier',
                items: params.items,
                sequence: 1,
            },
        ],
    };
}

/**
 * Partial split-payment evaluator (§6):
 * Never emit "تم الطلب" while any child is still unpaid.
 * Only paid children may be fulfilled!
 */
export function evaluateParentFulfillmentStatus(children: Array<{ childRef: string; state: OrderState }>): {
    overallStatus: 'ALL_FULFILLED' | 'ALL_PAID' | 'PARTIAL_PAID' | 'PENDING' | 'FAILED_OR_EXPIRED';
    fulfillableChildRefs: string[];
    pendingChildRefs: string[];
    showCompleteOrderBanner: boolean;
    summaryAr: string;
} {
    const paidOrFulfilled = children.filter((c) => c.state === 'PAID' || c.state === 'FULFILLED');
    const pending = children.filter((c) => c.state === 'DRAFT' || c.state === 'LOCKED' || c.state === 'PAYMENT_PENDING');
    const allFulfilled = children.length > 0 && children.every((c) => c.state === 'FULFILLED');
    const allPaid = children.length > 0 && paidOrFulfilled.length === children.length;

    if (allFulfilled) {
        return {
            overallStatus: 'ALL_FULFILLED',
            fulfillableChildRefs: children.map((c) => c.childRef),
            pendingChildRefs: [],
            showCompleteOrderBanner: true,
            summaryAr: 'تم تأكيد وتسليم طلبك بالكامل.',
        };
    }
    if (allPaid) {
        return {
            overallStatus: 'ALL_PAID',
            fulfillableChildRefs: paidOrFulfilled.map((c) => c.childRef),
            pendingChildRefs: [],
            showCompleteOrderBanner: true,
            summaryAr: 'تم تأكيد الدفع بالكامل وجارٍ التسليم.',
        };
    }
    if (paidOrFulfilled.length > 0 && pending.length > 0) {
        return {
            overallStatus: 'PARTIAL_PAID',
            fulfillableChildRefs: paidOrFulfilled.map((c) => c.childRef),
            pendingChildRefs: pending.map((c) => c.childRef),
            showCompleteOrderBanner: false,
            summaryAr: 'تم دفع جزء من الطلب فقط وجارٍ تسليم الجزء المدفوع — بانتظار إتمام الدفعة الثانية.',
        };
    }
    if (pending.length > 0) {
        return {
            overallStatus: 'PENDING',
            fulfillableChildRefs: [],
            pendingChildRefs: pending.map((c) => c.childRef),
            showCompleteOrderBanner: false,
            summaryAr: 'بانتظار تأكيد الدفع.',
        };
    }
    return {
        overallStatus: 'FAILED_OR_EXPIRED',
        fulfillableChildRefs: [],
        pendingChildRefs: [],
        showCompleteOrderBanner: false,
        summaryAr: 'لم يكتمل الدفع أو انتهت صلاحية الجلسة.',
    };
}
