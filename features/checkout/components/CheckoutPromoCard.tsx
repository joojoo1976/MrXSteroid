'use client';

import { Input } from '../../../shared/ui/input';
import type { CheckoutController } from '../checkoutFormTypes';

interface CheckoutPromoCardProps {
    isAr: boolean;
    isEg: boolean;
    checkout: CheckoutController;
}

export function CheckoutPromoCard({ isAr, isEg, checkout }: CheckoutPromoCardProps) {
    const {
        promoCode,
        setPromoCode,
        promoStatus,
        isPromoLoading,
        discountAmount,
        discountPct,
        handleApplyPromo,
    } = checkout;

    return (
        <div className="space-y-2">
            <label htmlFor="promoCode" className="ck-muted block">
                {isAr ? 'كود الخصم' : 'Promo code'}
            </label>
            <div className="flex gap-2">
                <Input
                    id="promoCode"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                    placeholder={isAr ? 'أدخل الكود' : 'Enter code'}
                    className="h-11 flex-1 rounded-xl border border-[#333338] bg-[#0E0E10] px-3 text-[#EDEBE6] placeholder:text-[#7C7A75]"
                    disabled={promoStatus?.valid}
                />
                <button
                    type="button"
                    onClick={handleApplyPromo}
                    disabled={isPromoLoading || promoStatus?.valid || !promoCode}
                    className="ck-secondary px-4 disabled:opacity-40"
                >
                    {isPromoLoading
                        ? (isAr ? 'جارٍ التحقق…' : 'Checking…')
                        : promoStatus?.valid
                            ? (isAr ? 'مُطبَّق' : 'Applied')
                            : (isAr ? 'تطبيق' : 'Apply')}
                </button>
            </div>

            {promoStatus && (
                <p className={promoStatus.valid ? 'ck-accent' : 'text-[#C97A6D]'}>
                    {promoStatus.message}
                    {promoStatus.valid && discountAmount > 0 && (
                        <>
                            {' — '}
                            {isAr ? 'وفّرت ' : 'You saved '}
                            {isEg
                                ? new Intl.NumberFormat(isAr ? 'ar-EG' : 'en-EG', { style: 'currency', currency: 'EGP', maximumFractionDigits: 0 }).format(discountAmount)
                                : `$${discountAmount.toFixed(2)}`}
                            {discountPct > 0 ? ` (${discountPct}%)` : ''}
                        </>
                    )}
                </p>
            )}
        </div>
    );
}
