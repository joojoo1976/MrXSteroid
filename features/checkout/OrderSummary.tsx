'use client';

import React from 'react';
import { Lock, ShoppingBag, ShoppingCart } from 'lucide-react';
import { Card } from '../../shared/ui/card';
import { ContentStrings } from '@/shared/types/types';
import DynamicBrandLogo from '../../shared/ui/DynamicBrandLogo';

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

const FullBrandName: React.FC<{ isAr: boolean; className?: string }> = ({ isAr, className }) => (
    <span className={`whitespace-nowrap font-black tracking-tighter ${className ?? ''}`}>
        {isAr ? (
            <>
                <span className="text-gold-500">مستر</span>
                <span className="text-white"> إكس</span>
                <span className="text-zinc-400">-</span>
                <span className="text-gold-500">سترويد</span>
            </>
        ) : (
            <span className="text-white">Mr. X-Steroid</span>
        )}
    </span>
);

const Row: React.FC<{ label: React.ReactNode; value: React.ReactNode; strong?: boolean }> = ({
    label,
    value,
    strong,
}) => (
    <div className="flex items-center justify-between gap-4">
        <span className={strong ? 'text-xs font-black text-zinc-200' : 'text-xs font-bold text-zinc-400'}>
            {label}
        </span>
        <span className={strong ? 'text-xs font-black text-white whitespace-nowrap' : 'text-xs font-black text-blue-300 text-end whitespace-nowrap'}>
            {value}
        </span>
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

    const vatLabel = isAr
        ? 'منها ضريبة قيمة مضافة 14%'
        : 'Includes 14% VAT';
    const beforeShipping = productsSubtotal + addonAmount + consultationAmount;

    return (
        <Card className="bg-zinc-900 border-zinc-800 shadow-3xl overflow-hidden border-2 rounded-[2.5rem] lg:sticky lg:top-32">
            <div className="p-6 border-b border-zinc-800 bg-black/40">
                <h3 className="text-lg font-black tracking-tight flex items-center gap-2.5 text-white">
                    <ShoppingBag className="w-5 h-5 text-blue-400" />
                    {content.orderSummary || (isAr ? 'ملخص الطلب' : 'Order Summary')}
                </h3>
            </div>

            <div className="p-6 space-y-5">
                <div className="flex gap-4 items-center">
                    <div className="w-16 h-22 bg-zinc-800 rounded-xl flex-shrink-0 overflow-hidden border border-white/5 shadow-2xl">
                        <img
                            src={isAr ? '/cover-ar.webp' : '/cover-en.webp'}
                            alt={isAr ? 'غلاف الكتاب' : 'Book Cover'}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                                (e.target as HTMLImageElement).src = '/images/site-logo-mascot.png';
                            }}
                        />
                    </div>
                    <div className="min-w-0">
                        <p className="text-[10px] font-black uppercase tracking-widest text-zinc-500">
                            {isAr ? 'فاتورة مجمعة' : 'Combined invoice'}
                        </p>
                        <div className="mt-1">
                            <DynamicBrandLogo inline variant="full" className="min-w-max" />
                        </div>
                        <p className="text-xs font-bold text-zinc-400 mt-1">
                            {isEg
                                ? (isAr ? 'الدفع بالجنيه المصري' : 'Billed in EGP')
                                : (isAr ? 'الدفع بالدولار الأمريكي' : 'Billed in USD')}
                        </p>
                    </div>
                </div>

                <div>
                    <div className="grid grid-cols-[1fr_auto_auto] gap-3 items-center text-[10px] font-black uppercase tracking-widest text-zinc-500 pb-2.5 border-b border-zinc-800/70">
                        <span>{isAr ? 'الصنف' : 'Item'}</span>
                        <span className="text-center">{isAr ? 'الكمية' : 'Qty'}</span>
                        <span className="text-end text-blue-300/80">{isAr ? 'القيمة' : 'Price'}</span>
                    </div>

                    <div className="space-y-3 pt-3">
                        {lines.length === 0 && (
                            <p className="text-xs font-bold text-zinc-500">
                                {isAr ? 'لا توجد بنود بعد.' : 'No items yet.'}
                            </p>
                        )}
                        {lines.map((line) => (
                            <div key={line.id} className="grid grid-cols-[1fr_auto_auto] gap-3 items-center">
                                <p className="text-sm font-bold text-white min-w-0 truncate">{line.label}</p>
                                <span className="text-xs font-bold text-zinc-400 text-center">×{line.qty}</span>
                                <span className="text-sm font-black text-blue-300 text-end whitespace-nowrap">
                                    {formatPrice(line.amount)}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="pt-1 space-y-2.5">
                    <Row
                        label={isAr ? 'الإجمالي قبل الشحن' : 'Subtotal before shipping'}
                        value={formatPrice(beforeShipping)}
                    />
                    <Row
                        label={content.shipping || (isAr ? 'الشحن' : 'Shipping')}
                        value={
                            shippingCost > 0 ? (
                                <span className="text-blue-300">+{formatPrice(shippingCost)}</span>
                            ) : (
                                <span className="text-green-500 uppercase">{isAr ? 'مجاني' : 'FREE'}</span>
                            )
                        }
                    />
                    {discountAmount > 0 && (
                        <Row
                            label={isAr ? 'خصم كود الخصم' : 'Promo discount'}
                            value={<span className="text-green-400">-{formatPrice(discountAmount)}</span>}
                        />
                    )}
                    {isEg && taxIncluded > 0 && (
                        <Row
                            label={vatLabel}
                            value={<span className="text-zinc-500">{formatPrice(taxIncluded)}</span>}
                        />
                    )}
                </div>

                <div className="pt-4 border-t border-zinc-700/60 flex items-center justify-between gap-4">
                    <span className="text-sm font-black text-white">{isAr ? 'المجموع الكلي' : 'Order Total'}</span>
                    <span className="text-xl md:text-2xl font-black text-blue-300 font-mono whitespace-nowrap">
                        {formatPrice(grandTotal)}
                    </span>
                </div>
            </div>

            <div className="p-6 pt-0 space-y-4">
                <button
                    type="button"
                    onClick={onSubmitOrder}
                    disabled={isProcessing || lines.length === 0}
                    className="w-full py-4 rounded-2xl bg-green-500 hover:bg-green-400 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed text-white font-black text-lg flex items-center justify-center gap-2.5 shadow-xl shadow-green-500/20 transition-all"
                >
                    {isProcessing ? (
                        <span className="flex items-center gap-2">
                            <span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                            {isAr ? 'جارٍ تجهيز الدفع…' : 'Preparing payment…'}
                        </span>
                    ) : (
                        <>
                            <ShoppingCart className="w-5 h-5" />
                            {isAr ? 'إتمام الطلب والدفع' : 'Complete order & pay'}
                        </>
                    )}
                </button>

                <p className="text-center text-[10px] text-zinc-500 font-bold">
                    {isAr
                        ? 'يُنشئ الموقع فاتورة مجمعة أولًا، ثم تُفتح بوابة الدفع لتحصيل إجمالي الفاتورة.'
                        : 'The site creates one combined invoice first, then opens the gateway to collect its total.'}
                </p>

                <p className="text-center">
                    <FullBrandName isAr={isAr} className="text-sm md:text-base" />
                </p>

                <div className="flex items-center justify-center gap-2.5 bg-zinc-800/80 rounded-xl py-3 px-4 border border-zinc-700/60">
                    <Lock className="w-4 h-4 text-zinc-300 shrink-0" />
                    <span className="text-[10px] font-bold text-zinc-200 tracking-wide text-center">
                        {content.securePaymentMessage || (isAr ? 'دفع آمن ومشفّر 100%' : '100% secure and encrypted payment')}
                    </span>
                </div>
            </div>
        </Card>
    );
};

export default OrderSummary;
