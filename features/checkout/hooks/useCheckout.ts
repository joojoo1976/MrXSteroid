'use client';

import { useState, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { paymentService, type ClientPaymentLeg } from '../../../shared/lib/payment.service';
import { 
    ShippingProvider, 
    calculateShippingRates,
} from '../../../shared/lib/logic';
import type { ContentStrings, Language, ProductVariant, PricingTier } from '@/shared/types/types';
import { buildCheckoutSchema } from '../lib/checkoutSchema';
import { calculateCheckoutTotals } from '../lib/checkoutTotals';
import { usePromoCode } from './usePromoCode';
import { useCheckoutSubmit } from './useCheckoutSubmit';
import { usePreferences } from '../../../context/PreferencesContext';
import type { CartLinePayload } from '../cart/useCart';

export interface CheckoutFormData {
    fullName: string;
    email: string;
    country: string;
    phoneNumber?: string;
    secondaryPhoneNumber?: string;
    countryCode?: string;
    secondaryCountryCode?: string;
    address?: string;
    city?: string;
    zipCode?: string;
    shippingProvider?: string;
    weight?: string;
    height?: string;
    age?: string;
    goal?: string;
    createAccount: boolean;
    agreeToTerms: boolean;
    userId?: string;
}

export interface useCheckoutOptions {
    content: ContentStrings;
    lang: Language;
    selectedTier: PricingTier & { requiresShipping?: boolean; requiresBodyStats?: boolean; selectedLanguage?: 'en' | 'ar'; selectedLocation?: 'EG' | 'GLOBAL' };
    totalAmount: number;
    productVariant: ProductVariant;
    isEg: boolean;
    onLocationChange: (isEg: boolean) => void;
    onDiscountChange?: (discountAmount: number) => void;
    quantity?: number;
    /** Multi-line cart. When present the submission creates one combined invoice. */
    lines?: CartLinePayload[];
    /** Changes whenever the cart changes; invalidates pending sessions. */
    cartSignature?: string;
    /** Any line ships, even when the primary product is digital. */
    hasPhysicalItems?: boolean;
    bookLanguage?: 'ar' | 'en';
    userId?: string;
    userEmail?: string;
    userName?: string;
    /** InstaPay transfer reference entered by the customer (optional). */
    instapayRef?: string;
    /** InstaPay receipt file (image/PDF) selected by the customer (required for InstaPay). */
    instapayFile?: File | null;
    /** Called with the created orderRef after a successful InstaPay submission. */
    onInstaPaySuccess?: (orderRef: string) => void;
}

export type PaymobMethod = 'card' | 'wallet' | 'kiosk' | 'paypal' | 'stripe' | 'instapay' | 'kashier';
export type RegionOption = 'EG' | 'GLOBAL';

export const useCheckout = (options: useCheckoutOptions) => {
    const { content, lang, selectedTier, totalAmount, productVariant, isEg: isEgProp, onLocationChange, onDiscountChange, quantity, lines, cartSignature, hasPhysicalItems, bookLanguage, userId, userEmail, userName, instapayRef, instapayFile, onInstaPaySuccess } = options;
    const [isProcessing, setIsProcessing] = useState(false);
    const [isRedirecting, setIsRedirecting] = useState(false);
    const [redirectUrl, setRedirectUrl] = useState<string | null>(null);
    const [paymentError, setPaymentError] = useState<string | null>(null);
    const [submissionCount, setSubmissionCount] = useState(0);
    const [shippingProviders, setShippingProviders] = useState<ShippingProvider[]>([]);
    const [isLoadingShipping, setIsLoadingShipping] = useState(false);
    const shippingRequestId = useRef(0);

    // Region is derived from the `isEg` prop so every toggle stays in sync.
    const regionOption: RegionOption = isEgProp ? 'EG' : 'GLOBAL';
    const [paymobMethod, setPaymobMethod] = useState<PaymobMethod>(regionOption === 'EG' ? 'kashier' : 'stripe');

    // Embedded Payment Flow State
    const [isCardElementReady, setIsCardElementReady] = useState(false);
    const [spaceremitCode, setSpaceremitCode] = useState<string | null>(null);
    const [paymentMethod, setPaymentMethod] = useState<'embedded' | 'redirect'>('redirect');

    // Stripe (Link by Stripe) embedded flow state
    const [stripeClientSecret, setStripeClientSecret] = useState<string | null>(null);
    const [stripeInvoiceId, setStripeInvoiceId] = useState<string | null>(null);
    const [isStripeReady, setIsStripeReady] = useState(false);

    // Multi-Leg Checkout Coordinator State
    const [multiLegSession, setMultiLegSession] = useState<{
        invoiceId: string;
        resumeToken?: string;
        legs: ClientPaymentLeg[];
    } | null>(null);

    useEffect(() => {
        if (typeof window === 'undefined') return;
        const raw = window.localStorage.getItem('mrx_active_multileg_invoice');
        if (!raw) return;

        let activeInvoiceId = '';
        let resumeToken: string | undefined = undefined;
        try {
            const parsed = JSON.parse(raw);
            if (parsed && typeof parsed === 'object') {
                activeInvoiceId = parsed.invoiceId || '';
                resumeToken = parsed.resumeToken || undefined;
            } else {
                activeInvoiceId = String(raw);
            }
        } catch {
            activeInvoiceId = raw;
        }

        if (!activeInvoiceId) return;

        paymentService.getCheckoutStatus(activeInvoiceId, { resumeToken }).then((res) => {
            if (res.success && res.isMultiLeg && !res.isCompleted) {
                setMultiLegSession({
                    invoiceId: activeInvoiceId,
                    resumeToken,
                    legs: res.legs || [],
                });
            } else if (res.isCompleted) {
                window.localStorage.removeItem('mrx_active_multileg_invoice');
                window.localStorage.removeItem(`mrx_multileg_${activeInvoiceId}`);
            }
        }).catch(() => {});
    }, []);

    const isAr = lang === 'ar';
    const { currency, formatPrice: globalFormatPrice } = usePreferences();
    const { promoCode, setPromoCode, promoStatus, isPromoLoading, handleApplyPromo } = usePromoCode(isAr);
    const DIGITAL_VARIANTS: ProductVariant[] = ['digital', 'digital_plus'];
    const isPhysical = hasPhysicalItems ?? !DIGITAL_VARIANTS.includes(productVariant);

    // Validation Schema
    const schema = buildCheckoutSchema({ content, isAr, selectedTier });

    const form = useForm<CheckoutFormData>({
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        resolver: zodResolver(schema) as any,
        defaultValues: {
            country: regionOption === 'EG' ? 'EG' : 'US',
            countryCode: '+20',
            secondaryCountryCode: '+20',
            createAccount: true,
            agreeToTerms: false,
            email: userEmail || '',
            fullName: userName || '',
            userId: userId || undefined,
            phoneNumber: '',
            secondaryPhoneNumber: ''
        }
    });

    const selectedCountry = form.watch('country');
    const selectedShippingId = form.watch('shippingProvider');
    const currentSelectionSignature = JSON.stringify([
        selectedTier.id,
        productVariant,
        totalAmount,
        quantity ?? 1,
        selectedCountry,
        selectedShippingId,
        regionOption,
        paymobMethod,
        cartSignature,
    ]);
    const selectionSignatureRef = useRef(currentSelectionSignature);
    selectionSignatureRef.current = currentSelectionSignature;

    // Invalidate any session that belongs to a selection the user has changed.
    useEffect(() => {
        setStripeClientSecret(null);
        setStripeInvoiceId(null);
        setIsStripeReady(false);
        setRedirectUrl(null);
    }, [selectedTier.id, productVariant, totalAmount, quantity, selectedCountry, selectedShippingId, regionOption, paymobMethod]);

    useEffect(() => {
        if (paymobMethod !== 'stripe') {
            setStripeClientSecret(null);
            setStripeInvoiceId(null);
            setIsStripeReady(false);
        }
    }, [paymobMethod]);

    const handleRegionChange = (newRegion: RegionOption) => {
        const isEgyptRegion = newRegion === 'EG';
        form.setValue('country', isEgyptRegion ? 'EG' : 'US');
        setPaymobMethod(isEgyptRegion ? 'kashier' : 'stripe');
        setStripeClientSecret(null);
        setStripeInvoiceId(null);
        setIsStripeReady(false);
        onLocationChange(isEgyptRegion);
    };

    // Region is owned by the page (`isEg` prop) and by the country field. Those
    // two must not both write it, or they fight: `regionOption` is derived from
    // `isEg` and this effect used to OR it with the country, so selecting
    // "Outside Egypt" re-asserted EG on the next render and the toggle reverted
    // instantly. The country field is now the only thing this effect reports.
    const prevIsEgProp = useRef(isEgProp);
    useEffect(() => {
        if (prevIsEgProp.current === isEgProp) return;
        prevIsEgProp.current = isEgProp;
        // Only correct the country when it contradicts the new region, so a
        // concrete country picked by the user (SA, AE, ...) is never overwritten.
        const countryIsEg = form.getValues('country') === 'EG';
        if (countryIsEg !== isEgProp) {
            form.setValue('country', isEgProp ? 'EG' : 'US');
        }

        // Country selection can change the parent region without going through
        // the region cards. Keep the gateway aligned with that externally-owned
        // region and discard any embedded Stripe session from the old region.
        setPaymobMethod(isEgProp ? 'kashier' : 'stripe');
        setStripeClientSecret(null);
        setStripeInvoiceId(null);
        setIsStripeReady(false);
    }, [isEgProp, form]);

    useEffect(() => {
        const requestId = ++shippingRequestId.current;
        const isEgFromCountry = selectedCountry === 'EG';
        onLocationChange(isEgFromCountry);

        // A shipping provider and its price belong to one country only. Drop
        // the previous selection immediately, before requesting rates for the
        // new country, so neither the summary nor invoice can reuse stale data.
        setShippingProviders([]);
        form.setValue('shippingProvider', '', { shouldValidate: true });

        if (!selectedTier.requiresShipping || !selectedCountry) {
            setIsLoadingShipping(false);
            return;
        }

        const fetchShipping = async () => {
            setIsLoadingShipping(true);
            try {
                const providers = await calculateShippingRates({ country: selectedCountry });
                if (requestId !== shippingRequestId.current) return;
                setShippingProviders(providers);
                if (providers.length > 0) {
                    form.setValue('shippingProvider', providers[0].id, { shouldValidate: true });
                }
            } catch {
                if (requestId === shippingRequestId.current) {
                    toast.error("Failed to load shipping rates");
                }
            } finally {
                if (requestId === shippingRequestId.current) {
                    setIsLoadingShipping(false);
                }
            }
        };
        void fetchShipping();

        return () => {
            // Prevent an older country request from replacing the latest rates
            // even when the transport cannot be aborted.
            if (shippingRequestId.current === requestId) shippingRequestId.current++;
        };
    }, [selectedCountry, selectedTier.requiresShipping, onLocationChange, form]);

    const isEg = regionOption === 'EG';
    // totalAmount already includes quantity × unit price + add-ons (passed from CheckoutPage).
    // Use it directly so the sent total matches what the user sees and what the server recomputes.
    const baseAmount = totalAmount;

    const selectedShipping = shippingProviders.find(p => p.id === selectedShippingId);
    const { discountAmount, discountPct, finalTotal } = calculateCheckoutTotals({
        baseAmount,
        shippingPrice: selectedShipping?.price || 0,
        promoStatus,
    });

    // Keep the parent's discountAmount in sync whenever the recomputed value
    // changes. Without this, a percentage promo applied before a shipping
    // selection would leave OrderSummary's grand total stale relative to the
    // amount actually charged (finalTotal).
    useEffect(() => {
        if (onDiscountChange) onDiscountChange(discountAmount);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [discountAmount]);

    const currentCurrency = isEg ? 'EGP' : currency;
    const prefCurrency = {
        code: currentCurrency,
        symbol: isEg ? 'ج.م' : '$',
        rate: 1,
        locale: isEg ? 'ar-EG' : 'en-US'
    };

    const formatAmount = (amount: number) => {
        if (isEg) {
            return new Intl.NumberFormat('ar-EG', {
                style: 'currency',
                currency: 'EGP',
                currencyDisplay: 'symbol'
            }).format(amount);
        }
        return globalFormatPrice(amount);
    };

    const formattedTotal = formatAmount(finalTotal);

 const onSubmit = useCheckoutSubmit({
 lines,
 currentSelectionSignature,
 submissionCount,
 setSubmissionCount,
 isAr,
 paymobMethod,
 instapayFile,
 selectedTier,
 quantity,
 isPhysical,
 instapayRef,
 promoCode,
 userId,
 selectionSignatureRef,
 setPaymentError,
 setRedirectUrl,
 setIsProcessing,
 setIsRedirecting,
 setStripeClientSecret,
 setStripeInvoiceId,
 setIsStripeReady,
 setMultiLegSession,
 onInstaPaySuccess,
 isEg,
 finalTotal,
 selectedShipping,
 discountAmount,
 lines, bookLanguage,
 });

    return {
        form,
        isProcessing,
        setIsProcessing,
        isRedirecting,
        redirectUrl,
        paymentError,
        setPaymentError,
        shippingProviders,
        isLoadingShipping,
        promoCode,
        setPromoCode,
        promoStatus,
        isPromoLoading,
        finalTotal,
        formattedTotal,
        discountAmount,
        discountPct,
        selectedShipping,
        handleApplyPromo,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        onSubmit: form.handleSubmit(onSubmit as any),
        // Region & Paymob Methods
        regionOption,
        setRegionOption: handleRegionChange,
        paymobMethod,
        setPaymobMethod,
        isEg,
        // Embedded payment flow compat
        isCardElementReady,
        setIsCardElementReady,
        spaceremitCode,
        setSpaceremitCode,
        paymentMethod,
        setPaymentMethod,
        prefCurrency,
        // Stripe embedded flow
        stripeClientSecret,
        stripeInvoiceId,
        isStripeReady,
        setIsStripeReady,
        // Multi-leg checkout coordinator
        multiLegSession,
        setMultiLegSession,
        clearMultiLegSession: () => {
            setMultiLegSession(null);
            if (typeof window !== 'undefined') {
                window.localStorage.removeItem('mrx_active_multileg_invoice');
            }
        },
    };
};
