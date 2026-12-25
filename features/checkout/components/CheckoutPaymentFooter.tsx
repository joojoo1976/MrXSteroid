'use client';

import { Checkbox } from '../../../shared/ui/checkbox';
import { cn } from '../../../shared/lib/utils';
import type { CheckoutController } from '../checkoutFormTypes';
import type { StripePaymentElementHandle } from '../StripePaymentElement';
import type { ContentStrings } from '@/shared/types/types';

interface CheckoutPaymentFooterProps {
    content: ContentStrings;
    isAr: boolean;
    checkout: CheckoutController;
    stripePaymentRef: React.RefObject<StripePaymentElementHandle | null>;
    onSuccess: () => void;
    openLegal?: (key: 'privacy' | 'terms' | 'refund' | 'disclaimer') => void;
}

export function CheckoutPaymentFooter({
    content,
    isAr,
    checkout,
    stripePaymentRef,
    onSuccess,
    openLegal,
}: CheckoutPaymentFooterProps) {
    const {
        form: { watch, setValue, formState: { errors } },
        paymentError,
        isProcessing,
        isRedirecting,
        paymobMethod,
        formattedTotal,
        stripeClientSecret,
        isStripeReady,
        setIsProcessing,
        setPaymentError,
    } = checkout;
    const isStripeSelected = paymobMethod === 'stripe';

    const renderAgreeText = (text: string) => {
        if (!text) return null;
        const parts = text.split(/(\[.*?\])/);
        return parts.map((part, i) => {
            if (part && part.startsWith('[') && part.endsWith(']')) {
                const label = part.slice(1, -1);
                return (
                    <button
                        key={i}
                        type="button"
                        onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            const l = label.toLowerCase();
                            if (l.includes('terms') || l.includes('شروط')) openLegal?.('terms');
                            else if (l.includes('privacy') || l.includes('خصوصية')) openLegal?.('privacy');
                            else if (l.includes('refund') || l.includes('استرجاع')) openLegal?.('refund');
                            else if (l.includes('disclaimer') || l.includes('إخلاء')) openLegal?.('disclaimer');
                        }}
                        className="text-[#C4A76A] underline underline-offset-2"
                    >
                        {label}
                    </button>
                );
            }
            return <span key={i}>{part}</span>;
        });
    };

    const buttonLabel = isProcessing || isRedirecting
        ? (isAr ? 'جارٍ التنفيذ…' : 'Working…')
        : paymobMethod === 'instapay'
            ? (isAr ? `تأكيد طلب إنستاباي (${formattedTotal})` : `Confirm InstaPay order (${formattedTotal})`)
            : (isAr ? `إتمام الدفع (${formattedTotal})` : `Pay ${formattedTotal}`);

    return (
        <div className="space-y-4">
            {paymentError && (
                <div className="rounded-xl border border-[#C97A6D] bg-[#1A1211] p-4">
                    <p className="text-[#C97A6D]">{paymentError}</p>
                </div>
            )}

            <div className="flex cursor-pointer items-start gap-3">
                <Checkbox
                    id="agreeToTerms"
                    checked={watch('agreeToTerms')}
                    onCheckedChange={(checked) => setValue('agreeToTerms', checked as boolean)}
                    className="mt-1"
                />
                <label htmlFor="agreeToTerms" className="ck-muted cursor-pointer">
                    {renderAgreeText(content.checkoutAgree)}
                </label>
            </div>
            {errors.agreeToTerms && <p className="text-[#C97A6D]">{errors.agreeToTerms.message}</p>}

            <button
                id="checkout-submit-btn"
                type="submit"
                disabled={isProcessing || isRedirecting || (isStripeSelected && !!stripeClientSecret && !isStripeReady)}
                onClick={(e) => {
                    if (isStripeSelected && stripeClientSecret) {
                        e.preventDefault();
                        if (!stripePaymentRef.current) {
                            setPaymentError(isAr ? 'عنصر الدفع لم يكتمل تحميله بعد.' : 'The payment element is not ready yet.');
                            return;
                        }
                        setPaymentError(null);
                        setIsProcessing(true);
                        stripePaymentRef.current.confirmPayment()
                            .then(({ success, error }) => {
                                setIsProcessing(false);
                                if (!success) {
                                    setPaymentError(error || (isAr ? 'فشل تأكيد الدفع.' : 'Payment confirmation failed.'));
                                } else {
                                    onSuccess?.();
                                }
                            })
                            .catch((err: Error) => {
                                setIsProcessing(false);
                                setPaymentError(err.message || (isAr ? 'فشل تأكيد الدفع.' : 'Payment confirmation failed.'));
                            });
                    }
                }}
                className={cn('ck-primary', (isProcessing || isRedirecting) && 'opacity-60')}
            >
                {buttonLabel}
            </button>

            <p className="ck-muted text-center">
                {isAr ? 'دفع آمن ومشفّر — لا نخزّن بيانات البطاقة.' : 'Secure, encrypted payment — we never store card details.'}
            </p>
        </div>
    );
}
