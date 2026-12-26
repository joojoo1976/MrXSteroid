'use client';

import React from 'react';
import { Lock } from 'lucide-react';
import { ContentStrings } from '@/shared/types/types';

export interface SummaryLine {
    id: string;
    label: string;
    qty: number;
    unitAmount: number;
    amount: number;
}

interface OrderSummaryProps {
    content: ContentStrings;
    isAr: boolean;
    isEg?: boolean;
    lines: SummaryLine[];
    /** Products only, before shipping and services. */
    productsSubtotal: number;
    addonAmount: number;
    consultationAmount: number;
    shippingCost: number;
    discountAmount: number;
    /** VAT already contained in the displayed prices (Egypt, 14%). */
    taxIncluded?: number;
    grandTotal: number;
    isProcessing?: boolean;
    onSubmitOrder?: () => void;
}

const Row: React.FC<{ label: string; value: React.ReactNode; emphasis?: boolean }> = ({
    label,
    value,
    emphasis,
}) => (
    <div className="flex items-baseline justify-between gap-4">
        <span className={emphasis ? 'text-[#EDEBE6]' : 'ck-muted'}>{label}</span>
        <span className={`whitespace-nowrap ${emphasis ? 'text-[#EDEBE6]' : 'text-[#CFCCC5]'}`}>{value}</span>
    </div>
);

export const OrderSummary: React.FC<OrderSummaryProps> = ({
    content,
    isAr,
    isEg,
    lines,
    productsSubtotal,
    addonAmount,
    consultationAmount,
    shippingCost,
    discountAmount,
    taxIncluded = 0,
    grandTotal,
    isProcessing = false,
    onSubmitOrder,
}) => {
    const formatPrice = React.useCallback(
        (amount: number) => {
            if (isEg) {
                return new Intl.NumberFormat(isAr ? 'ar-EG' : 'en-EG', {
                    style: 'currency',
                    currency: 'EGP',
                    currencyDisplay: 'symbol',
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 0,
                }).format(amount);
            }
            return new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD',
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
            }).format(amount);
        },
        [isAr, isEg]
    );

    const beforeShipping = productsSubtotal + addonAmount + consultationAmount;

    return (
        <div className="ck-surface p-6">
            <div className="flex items-baseline justify-between gap-4 mb-4">
                <h2 className="ck-section-title">
                    {content.orderSummary || (isAr ? 'ملخص الطلب' : 'Order summary')}
                </h2>
                <span className="ck-muted">{isAr ? 'فاتورة مجمعة' : 'Combined invoice'}</span>
            </div>

            <div className="space-y-3">
                {lines.length === 0 && (
                    <p className="ck-muted">{isAr ? 'لا توجد بنود بعد.' : 'No items yet.'}</p>
                )}
                {lines.map((line) => (
                    <div key={line.id} className="flex items-baseline justify-between gap-4">
                        <p className="text-[#EDEBE6] min-w-0 truncate">
                            {line.label}
                            {line.qty > 1 && <span className="ck-muted"> ×{line.qty}</span>}
                        </p>
                        <span className="text-[#EDEBE6] whitespace-nowrap">{formatPrice(line.amount)}</span>
                    </div>
                ))}
            </div>

            <div className="border-t border-[#26262A] mt-4 pt-4 space-y-2">
                <Row
                    label={isAr ? 'الإجمالي قبل الشحن' : 'Subtotal before shipping'}
                    value={formatPrice(beforeShipping)}
                />
                <Row
                    label={content.shipping || (isAr ? 'الشحن' : 'Shipping')}
                    value={
                        shippingCost > 0
                            ? formatPrice(shippingCost)
                            : (isAr ? 'مجاني' : 'Free')
                    }
                />
                {discountAmount > 0 && (
                    <Row
                        label={isAr ? 'خصم كود الخصم' : 'Promo discount'}
                        value={`-${formatPrice(discountAmount)}`}
                    />
                )}
                {isEg && taxIncluded > 0 && (
                    <Row
                        label={isAr ? 'منها ضريبة قيمة مضافة 14%' : 'Includes 14% VAT'}
                        value={formatPrice(taxIncluded)}
                    />
                )}
            </div>

            <div className="border-t border-[#26262A] mt-4 pt-4 flex items-baseline justify-between gap-4">
                <span className="text-[#EDEBE6]">{isAr ? 'المجموع الكلي' : 'Order total'}</span>
                <span className="ck-accent text-[22px] leading-none">
                    {formatPrice(grandTotal)}
                </span>
            </div>

            <button
                type="button"
                onClick={onSubmitOrder}
                disabled={isProcessing || lines.length === 0}
                className="ck-primary mt-6"
            >
                {isProcessing
                    ? (isAr ? 'جارٍ تجهيز الدفع…' : 'Preparing payment…')
                    : (isAr ? 'إتمام الطلب والدفع' : 'Complete order & pay')}
            </button>

            <p className="ck-muted mt-3">
                {isAr
                    ? 'يُنشئ الموقع الفاتورة المجمعة أولًا، ثم تُفتح بوابة الدفع لتحصيل إجماليها.'
                    : 'The site builds the combined invoice first, then opens the gateway to collect its total.'}
            </p>

            <p className="ck-muted mt-4 inline-flex items-center gap-2">
                <Lock className="w-3.5 h-3.5" />
                {content.securePaymentMessage || (isAr ? 'دفع آمن ومشفّر' : 'Secure, encrypted payment')}
            </p>
        </div>
    );
};

export default OrderSummary;
