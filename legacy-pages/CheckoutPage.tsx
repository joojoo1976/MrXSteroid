'use client';

import React, { useCallback, useMemo, useState } from 'react';
import { ArrowLeft, Lock } from 'lucide-react';
import { CheckoutForm, NewPricingTier } from '../features/checkout/CheckoutForm';
import { ContentStrings, Page, PricingTier, ProductVariant } from '@/shared/types/types';
import { usePreferences } from '../context/PreferencesContext';
import { useRegion } from '../context/RegionContext';

import { CartBuilder } from '../features/checkout/cart/CartBuilder';
import { useCart, type CartItem } from '../features/checkout/cart/useCart';
import {
    CART_PRODUCTS,
    COACHING_ADDON,
    CONSULTATION_SERVICE,
    cartUnitPrice,
    type CartCurrency,
    type CartProductId,
} from '../features/checkout/cart/catalog';
import { OrderSummary, type SummaryLine } from '../features/checkout/OrderSummary';
import { DirectServicesCheckoutSection } from '../features/checkout/DirectServicesCheckoutSection';
import {
    EGYPT_VAT_POLICY,
    computeTaxAmount,
    computeTaxableBase,
} from '../server/payments/tax';

interface CheckoutPageProps {
    content: ContentStrings;
    selectedTier: PricingTier | null;
    navigateTo: (page: Page) => void;
    onSuccess: () => void;
    openLegal: (key: 'privacy' | 'terms' | 'refund' | 'disclaimer') => void;
    /** Server-resolved flag. When false the legacy direct-services section is hidden. */
    showDirectServices?: boolean;
}

const CART_PRODUCT_IDS: CartProductId[] = CART_PRODUCTS.map((product) => product.id);

function parseDeepLinkCart(): { items: CartItem[] | undefined; addon: boolean; region: 'EG' | 'GLOBAL' | null } {
    if (typeof window === 'undefined') return { items: undefined, addon: false, region: null };
    const params = new URLSearchParams(window.location.search);
    const plan = (params.get('plan') || params.get('variant') || '').toLowerCase();
    const regionParam = (params.get('region') || params.get('location') || '').toUpperCase();
    const region = regionParam === 'EG' || regionParam === 'GLOBAL' ? regionParam : null;

    if (!plan) return { items: undefined, addon: false, region };

    const wantsAddon = plan.endsWith('_plus');
    const base = (wantsAddon ? plan.replace('_plus', '') : plan) as CartProductId;
    if (!CART_PRODUCT_IDS.includes(base)) return { items: undefined, addon: false, region };

    const qtyParam = Number(params.get('qty') || params.get('quantity') || '1');
    const quantity = Number.isFinite(qtyParam) ? Math.min(10, Math.max(1, Math.floor(qtyParam))) : 1;
    return { items: [{ tierId: base, quantity }], addon: wantsAddon, region };
}

const CheckoutPage: React.FC<CheckoutPageProps> = ({
    content,
    selectedTier,
    navigateTo,
    onSuccess,
    openLegal,
    showDirectServices = false,
}) => {
    const { language } = usePreferences();
    const { isEgypt: isGeoEgypt } = useRegion();
    const isAr = language === 'ar';

    const [bookLanguage, setBookLanguage] = useState<'ar' | 'en'>(
        () => selectedTier?.selectedLanguage ?? (isAr ? 'ar' : 'en')
    );

    const [isEg, setIsEg] = useState<boolean>(() => {
        if (selectedTier?.selectedLocation) return selectedTier.selectedLocation === 'EG';
        return isAr || isGeoEgypt;
    });

    const currency: CartCurrency = isEg ? 'EGP' : 'USD';
    const cart = useCart(currency);
    const [shippingCost, setShippingCost] = useState(0);
    const [discountAmount, setDiscountAmount] = useState(0);

    React.useEffect(() => {
        if (window.location.search === '' && window.location.hash !== '#plans') return;
        const deepLink = parseDeepLinkCart();
        if (deepLink.region) setIsEg(deepLink.region === 'EG');
        if (deepLink.items) {
            cart.reset(deepLink.items);
            if (deepLink.addon) cart.toggleCoaching();
        }
        // Applied once, after hydration, so server and client markup agree.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const formatPrice = useCallback(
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

    const handleRegionChange = useCallback((nextIsEg: boolean) => {
        setIsEg(nextIsEg);
        setShippingCost(0);
    }, []);

    const primaryProduct = cart.items[0]?.tierId ?? 'digital';
    const requiresShipping = cart.totals.hasPhysical;

    const selectedTierForForm: NewPricingTier = useMemo(
        () => ({
            id: primaryProduct as ProductVariant,
            name: primaryProduct,
            price: cart.totals.itemsTotal,
            description: '',
            features: [],
            buttonText: '',
            requiresShipping,
            requiresBodyStats: cart.coachingAddon,
            selectedLanguage: bookLanguage,
            selectedLocation: isEg ? 'EG' : 'GLOBAL',
            includesEbook: true,
            includesAudiobook: true,
            includesCoaching: cart.coachingAddon,
        }),
        [primaryProduct, cart.totals.itemsTotal, requiresShipping, cart.coachingAddon, bookLanguage, isEg]
    );

    const summaryLines: SummaryLine[] = useMemo(() => {
        const lines: SummaryLine[] = cart.items.map((item) => {
            const unit = cartUnitPrice(item.tierId, currency);
            const product = CART_PRODUCTS.find((entry) => entry.id === item.tierId);
            return {
                id: item.tierId,
                label: product ? (isAr ? product.nameAr : product.nameEn) : item.tierId,
                qty: item.quantity,
                unitAmount: unit,
                amount: unit * item.quantity,
            };
        });
        if (cart.coachingAddon) {
            lines.push({
                id: COACHING_ADDON.tierId,
                label: isAr ? COACHING_ADDON.nameAr : COACHING_ADDON.nameEn,
                qty: 1,
                unitAmount: cart.totals.addonPrice,
                amount: cart.totals.addonPrice,
            });
        }
        if (cart.consultation) {
            lines.push({
                id: CONSULTATION_SERVICE.tierId,
                label: isAr ? 'جلسة استشارة وتقييم مخصص' : 'Custom consultation & assessment',
                qty: 1,
                unitAmount: cart.totals.consultationPrice,
                amount: cart.totals.consultationPrice,
            });
        }
        return lines;
    }, [cart.items, cart.coachingAddon, cart.consultation, cart.totals, currency, isAr]);

    const grandTotal = Math.max(0, cart.totals.itemsTotal + shippingCost - discountAmount);
    const taxIncluded = isEg
        ? computeTaxAmount(
              computeTaxableBase({
                  subtotal: cart.totals.itemsTotal,
                  discount: discountAmount,
                  shipping: shippingCost,
                  policy: EGYPT_VAT_POLICY,
              }),
              EGYPT_VAT_POLICY
          )
        : 0;

    if (cart.isEmpty) {
        return (
            <div className="checkout-shell min-h-screen flex items-center justify-center p-6">
                <div className="ck-surface w-full max-w-md p-8 text-center">
                    <h1 className="ck-title mb-2">{isAr ? 'سلة التسوق فارغة' : 'Your cart is empty'}</h1>
                    <p className="ck-muted mb-6">
                        {isAr ? 'اختر باقة قبل المتابعة لإتمام الدفع.' : 'Select a plan before proceeding to checkout.'}
                    </p>
                    <button
                        type="button"
                        onClick={() => navigateTo(Page.HOME)}
                        className="ck-primary"
                    >
                        {content.backToHome || (isAr ? 'العودة للرئيسية' : 'Back to Home')}
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="checkout-shell min-h-screen py-16 md:py-24 px-4 md:px-8" dir={isAr ? 'rtl' : 'ltr'}>
            <div className="max-w-6xl mx-auto">
                <header className="mb-10">
                    <button
                        type="button"
                        onClick={() => navigateTo(Page.HOME)}
                        className="inline-flex items-center gap-2 text-[#A3A19B] hover:text-[#EDEBE6] mb-6"
                    >
                        <ArrowLeft className={`w-4 h-4 ${isAr ? 'rotate-180' : ''}`} />
                        {isAr ? 'رجوع' : 'Back'}
                    </button>

                    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                        <div>
                            <h1 className="ck-title">
                                {content.checkoutTitle || (isAr ? 'إتمام الدفع' : 'Checkout')}
                            </h1>
                            <p className="ck-muted mt-2">
                                {isAr
                                    ? 'فاتورة واحدة لكل ما اخترته، والدفع عبر البوابة المناسبة لبلدك.'
                                    : 'One invoice for everything you selected, paid through the gateway that matches your country.'}
                            </p>
                        </div>
                        <p className="inline-flex items-center gap-2 text-[#A3A19B]">
                            <Lock className="w-4 h-4" />
                            {isAr ? 'دفع آمن ومشفّر' : 'Secure, encrypted payment'}
                        </p>
                    </div>
                </header>

                <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-start">
                    <div className="lg:col-span-7 space-y-8">
                        <section id="plans" aria-labelledby="checkout-plans-heading" className="scroll-mt-24">
                            <h2 id="checkout-plans-heading" className="sr-only">
                                {isAr ? 'اختر منتجات فاتورتك' : 'Build your invoice'}
                            </h2>
                            <CartBuilder
                                cart={cart}
                                isAr={isAr}
                                isEg={isEg}
                                currency={currency}
                                onRegionChange={handleRegionChange}
                                bookLanguage={bookLanguage}
                                onBookLanguageChange={setBookLanguage}
                                formatPrice={formatPrice}
                            />
                        </section>

                        {!isEg && showDirectServices && <DirectServicesCheckoutSection isAr={isAr} />}

                        <section className="space-y-4">
                            <CheckoutForm
                                content={content}
                                lang={language}
                                selectedTier={selectedTierForForm}
                                onSuccess={onSuccess}
                                productVariant={primaryProduct as ProductVariant}
                                quantity={1}
                                isEg={isEg}
                                onLocationChange={handleRegionChange}
                                onShippingChange={setShippingCost}
                                onDiscountChange={setDiscountAmount}
                                totalAmount={cart.totals.itemsTotal}
                                lines={cart.lines.map((line) =>
                                    line.kind === 'product' ? { ...line, language: bookLanguage } : line
                                )}
                                cartSignature={`${cart.signature}|${bookLanguage}|${isEg ? 'EG' : 'GLOBAL'}`}
                                hasPhysicalItems={requiresShipping}
                                bookLanguage={bookLanguage}
                                openLegal={openLegal}
                            />
                        </section>
                    </div>

                    <aside className="lg:col-span-5 lg:sticky lg:top-24">
                        <OrderSummary
                            content={content}
                            isAr={isAr}
                            isEg={isEg}
                            lines={summaryLines}
                            productsSubtotal={cart.totals.productsSubtotal}
                            addonAmount={cart.totals.addonPrice}
                            consultationAmount={cart.totals.consultationPrice}
                            shippingCost={shippingCost}
                            discountAmount={discountAmount}
                            taxIncluded={taxIncluded}
                            grandTotal={grandTotal}
                            onSubmitOrder={() => document.getElementById('checkout-submit-btn')?.click()}
                        />
                    </aside>
                </div>
            </div>
        </div>
    );
};

export default CheckoutPage;
