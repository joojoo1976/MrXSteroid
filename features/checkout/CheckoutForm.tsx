'use client';

import React, { useEffect, useRef } from 'react';
import { CreditCard, Globe } from 'lucide-react';
import { cn } from '../../shared/lib/utils';
import { usePreferences } from '../../context/PreferencesContext';
import { useAuth } from '../../context/AuthContext';
import { useCheckout } from '../../features/checkout/hooks/useCheckout';
import { useInstapayReceipt } from '../../features/checkout/hooks/useInstapayReceipt';
import { env } from '../../config/env';
import { StripePaymentElement, type StripePaymentElementHandle } from './StripePaymentElement';
import { CheckoutBillingCard } from './components/CheckoutBillingCard';
import { CheckoutPromoCard } from './components/CheckoutPromoCard';
import { CheckoutPaymobHiddenMethods } from './components/CheckoutPaymobHiddenMethods';
import { CheckoutInstapayMethod } from './components/CheckoutInstapayMethod';
import { CheckoutHiddenPaypalMethod } from './components/CheckoutHiddenPaypalMethod';
import { CheckoutGlobalMethods } from './components/CheckoutGlobalMethods';
import { CheckoutPaymentFooter } from './components/CheckoutPaymentFooter';
import { MultiLegCheckoutCoordinator } from './MultiLegCheckoutCoordinator';
import type { CheckoutFormProps } from './checkoutFormTypes';

export type { NewPricingTier, CheckoutFormProps } from './checkoutFormTypes';

export const CheckoutForm: React.FC<CheckoutFormProps> = ({
    content,
    lang,
    selectedTier,
    productVariant,
    isEg: isEgProp,
    onLocationChange,
    onShippingChange,
    onDiscountChange,
    totalAmount,
    quantity,
    onSuccess,
    openLegal,
    lines,
    cartSignature,
    hasPhysicalItems,
    bookLanguage,
}) => {
    const { unitSystem, language: prefLang, formatPrice } = usePreferences();
    const isAr = prefLang === 'ar';
    const isImperial = unitSystem === 'imperial';

    const { user, profileData, isAuthenticated } = useAuth();
    const instapayReceipt = useInstapayReceipt(isAr);

    const checkout = useCheckout({
        content,
        lang,
        selectedTier,
        totalAmount,
        productVariant,
        isEg: isEgProp,
        onLocationChange,
        onDiscountChange,
        quantity,
        lines,
        cartSignature,
        hasPhysicalItems,
        bookLanguage,
        userId: user?.id,
        userEmail: user?.email,
        userName: profileData?.full_name || user?.user_metadata?.full_name || user?.user_metadata?.name,
        instapayRef: instapayReceipt.ref,
        instapayFile: instapayReceipt.file,
        onInstaPaySuccess: (orderRef) => {
            window.location.assign(`/payment-pending?gateway=instapay&txn=${encodeURIComponent(orderRef)}`);
        },
    });

    const { form, paymobMethod, setPaymobMethod, selectedShipping, stripeClientSecret, stripeInvoiceId, isStripeReady, setIsStripeReady, setPaymentError, multiLegSession, clearMultiLegSession } = checkout;
    const { watch, setValue } = form;
    const stripePaymentRef = useRef<StripePaymentElementHandle>(null);
    const stripePublishableKey = env.STRIPE_PUBLISHABLE_KEY || '';
    const isStripeSelected = paymobMethod === 'stripe';
    const isCartMode = Boolean(lines && lines.length > 0);

    // Auto-fill authenticated user data
    useEffect(() => {
        if (isAuthenticated && user && user.email) {
            const currentEmail = watch('email');
            if (!currentEmail) {
                setValue('email', user.email, { shouldValidate: true });
            }

            const currentFullName = watch('fullName');
            if (!currentFullName) {
                const fullName = profileData?.full_name
                    || user.user_metadata?.full_name
                    || user.user_metadata?.name
                    || '';
                if (fullName) {
                    setValue('fullName', fullName, { shouldValidate: true });
                }
            }
        }
    }, [isAuthenticated, user, profileData, setValue, watch]);

    // Notify parent about shipping cost changes
    useEffect(() => {
        if (onShippingChange) {
            onShippingChange(selectedShipping?.price || 0);
        }
    }, [selectedShipping, onShippingChange]);

    return (
        <>
            {multiLegSession && (
                <MultiLegCheckoutCoordinator
                    invoiceId={multiLegSession.invoiceId}
                    resumeToken={multiLegSession.resumeToken}
                    initialLegs={multiLegSession.legs}
                    isAr={isAr}
                    onCompleted={() => {
                        clearMultiLegSession();
                        onSuccess?.();
                    }}
                    onCancel={clearMultiLegSession}
                />
            )}

            <form onSubmit={checkout.onSubmit} className="space-y-6" dir={isAr ? 'rtl' : 'ltr'}>
                <CheckoutBillingCard
                    content={content}
                    isAr={isAr}
                    isImperial={isImperial}
                    isEg={isEgProp}
                    selectedTier={selectedTier}
                    formatPrice={formatPrice}
                    checkout={checkout}
                />

                <CheckoutPromoCard isAr={isAr} isEg={isEgProp} checkout={checkout} />

                <div className="space-y-3">
                    <h3 className="ck-section-title">{isAr ? 'طريقة الدفع' : 'Payment method'}</h3>

                    <div className="ck-surface p-4 space-y-2">
                        {isEgProp ? (
                            <>
                                <button
                                    type="button"
                                    id="checkout-method-kashier"
                                    onClick={() => setPaymobMethod('kashier')}
                                    aria-pressed={paymobMethod === 'kashier'}
                                    className={cn(
                                        'w-full flex items-center justify-between gap-4 rounded-xl border p-4 text-start',
                                        paymobMethod === 'kashier'
                                            ? 'border-[#C4A76A] bg-[#1A1710]'
                                            : 'border-[#26262A] bg-[#0E0E10]'
                                    )}
                                >
                                    <span className="flex items-center gap-3">
                                        <CreditCard className="w-4 h-4 text-[#A3A19B]" />
                                        <span>
                                            <span className="block text-[#EDEBE6]">
                                                {isAr ? 'كاشير — بطاقة بنكية أو محفظة' : 'Kashier — card or wallet'}
                                            </span>
                                            <span className="block ck-muted">
                                                {isAr ? 'فيزا، ماستركارد، ميزة بالجنيه المصري' : 'Visa, Mastercard and Meeza in EGP'}
                                            </span>
                                        </span>
                                    </span>
                                    <span className="ck-muted">{isAr ? 'EGP' : 'EGP'}</span>
                                </button>

                                {/* HIDING PAYMOB METHODS TEMPORARILY */}
                                {false && (
                                    <CheckoutPaymobHiddenMethods
                                        isAr={isAr}
                                        checkout={checkout}
                                        cardId="checkout-method-card"
                                        walletId="checkout-method-wallet"
                                        kioskId="checkout-method-kiosk"
                                    />
                                )}

                                <CheckoutInstapayMethod isAr={isAr} checkout={checkout} receipt={instapayReceipt} />
                            </>
                        ) : (
                            <>
                                {/* HIDING PAYMOB METHODS TEMPORARILY */}
                                {false && (
                                    <CheckoutHiddenPaypalMethod isAr={isAr} checkout={checkout} id="checkout-method-paypal" />
                                )}

                                {isCartMode ? (
                                    <div
                                        id="checkout-method-global"
                                        className="flex items-center justify-between gap-4 rounded-xl border border-[#C4A76A] bg-[#1A1710] p-4"
                                    >
                                        <span className="flex items-center gap-3">
                                            <Globe className="w-4 h-4 text-[#A3A19B]" />
                                            <span>
                                                <span className="block text-[#EDEBE6]">
                                                    {isAr ? 'Fourthwall — الدفع الدولي' : 'Fourthwall — global checkout'}
                                                </span>
                                                <span className="block ck-muted">
                                                    {isAr
                                                        ? 'الفاتورة تُبنى هنا، ثم تُحصَّل بالدولار عبر المتجر.'
                                                        : 'The invoice is built here, then collected in USD by the storefront.'}
                                                </span>
                                            </span>
                                        </span>
                                        <span className="ck-muted">USD</span>
                                    </div>
                                ) : (
                                    <CheckoutGlobalMethods isAr={isAr} checkout={checkout} />
                                )}
                            </>
                        )}

                        {isStripeSelected && !isCartMode && (
                            <div id="checkout-stripe-element" className="pt-4 border-t border-[#26262A]">
                                {stripeClientSecret ? (
                                    stripePublishableKey ? (
                                        <StripePaymentElement
                                            ref={stripePaymentRef}
                                            clientSecret={stripeClientSecret}
                                            publishableKey={stripePublishableKey}
                                            locale={isAr ? 'ar' : 'en'}
                                            successUrl={`${typeof window !== 'undefined' ? window.location.origin : ''}/success?txn=${stripeInvoiceId || ''}`}
                                            onReady={() => setIsStripeReady(true)}
                                            onError={(msg) => {
                                                setPaymentError(isAr ? `فشل الدفع: ${msg}` : `Payment failed: ${msg}`);
                                            }}
                                        />
                                    ) : (
                                        <p className="text-[#C97A6D]">
                                            {isAr ? 'Stripe غير مكوّن حاليًا.' : 'Stripe is not configured.'}
                                        </p>
                                    )
                                ) : (
                                    <p className="ck-muted">
                                        {isAr ? 'اضغط زر الدفع بالأسفل لتجهيز جلسة Stripe آمنة.' : 'Press the pay button below to start a secure Stripe session.'}
                                    </p>
                                )}
                            </div>
                        )}

                        <p className="ck-muted pt-2">
                            {isAr
                                ? 'لا نحتفظ ببيانات بطاقتك؛ التحصيل يتم على صفحة البوابة المشفّرة.'
                                : 'We never store your card details; collection happens on the encrypted gateway page.'}
                        </p>
                    </div>

                    <CheckoutPaymentFooter
                        content={content}
                        isAr={isAr}
                        checkout={checkout}
                        stripePaymentRef={stripePaymentRef}
                        onSuccess={onSuccess}
                        openLegal={openLegal}
                    />
                </div>
            </form>
        </>
    );
};

export default CheckoutForm;
