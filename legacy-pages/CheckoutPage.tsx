'use client';

import React, { useCallback, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ShieldCheck, ShoppingBag, Zap } from 'lucide-react';
import { CheckoutForm, NewPricingTier } from '../features/checkout/CheckoutForm';
import { Button } from '../shared/ui/button';
import { Card } from '../shared/ui/card';
import { ContentStrings, Page, PricingTier, ProductVariant } from '@/shared/types/types';
import DynamicBrandLogo from '../shared/ui/DynamicBrandLogo';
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
import { KASHIER_PAYMENT_PAGES } from '../server/payments/paymentLinkConfig';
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

    // Deep links (?plan=...&region=...) are applied after hydration so the
    // server-rendered markup and the first client render always agree.
    const didApplyDeepLink = React.useRef(false);
    React.useEffect(() => {
        if (didApplyDeepLink.current) return;
        didApplyDeepLink.current = true;
        const deepLink = parseDeepLinkCart();
        if (deepLink.region) setIsEg(deepLink.region === 'EG');
        if (deepLink.items) {
            cart.reset(deepLink.items);
            if (deepLink.addon) cart.toggleCoaching();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Direct `/checkout#plans` visits may arrive before hydration.
    React.useEffect(() => {
        if (window.location.hash !== '#plans') return;
        requestAnimationFrame(() => {
            document.getElementById('plans')?.scrollIntoView({ block: 'start' });
        });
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
        // A stale shipping selection from the other region must not survive.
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
            <div className="min-h-screen flex items-center justify-center p-4">
                <Card className="max-w-md w-full bg-zinc-900 border-zinc-800 p-8 text-center space-y-6">
                    <div className="w-20 h-20 bg-zinc-800 rounded-full flex items-center justify-center mx-auto">
                        <ShoppingBag className="w-10 h-10 text-zinc-500" />
                    </div>
                    <h2 className="text-2xl font-black text-white">{isAr ? 'سلة التسوق فارغة' : 'Your cart is empty'}</h2>
                    <p className="text-zinc-400">
                        {isAr ? 'يرجى اختيار باقة قبل المتابعة لإتمام الدفع.' : 'Please select a plan before proceeding to checkout.'}
                    </p>
                    <Button onClick={() => navigateTo(Page.HOME)} className="w-full bg-gold-500 text-black font-black">
                        {content.backToHome || (isAr ? 'العودة للرئيسية' : 'Back to Home')}
                    </Button>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-black text-white py-20 px-4 md:px-8" dir={isAr ? 'rtl' : 'ltr'}>
            <div className="fixed inset-0 overflow-hidden -z-10">
                <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-gold-500/5 blur-[120px] rounded-full" />
                <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-500/5 blur-[120px] rounded-full" />
            </div>

            <div className="max-w-7xl mx-auto">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 md:gap-8 mb-16 px-4">
                    <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }}>
                        <Button
                            variant="ghost"
                            onClick={() => navigateTo(Page.HOME)}
                            className="group hover:bg-white/5 text-zinc-400 hover:text-white mb-4"
                        >
                            <ArrowLeft className={`w-4 h-4 ${isAr ? 'rotate-180' : ''} mr-2 group-hover:-translate-x-1 transition-transform`} />
                            {isAr ? 'رجوع' : 'Back'}
                        </Button>
                        <div className="flex items-center gap-3 flex-wrap">
                            <div className="min-w-max shrink-0">
                                <DynamicBrandLogo variant="full" showMascot={false} className="text-2xl md:text-3xl" />
                            </div>
                            <div className="h-8 w-px bg-zinc-800 hidden md:block shrink-0" />
                            <h1 className="text-2xl md:text-3xl font-black tracking-tighter uppercase text-zinc-400 whitespace-nowrap">
                                {content.checkoutTitle || (isAr ? 'إتمام الدفع' : 'Secure Checkout')}
                            </h1>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="flex items-center gap-4 px-6 py-3 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-xl shrink-0"
                    >
                        <ShieldCheck className="w-6 h-6 text-green-500" />
                        <div>
                            <p className="text-[10px] font-black uppercase text-zinc-500 tracking-widest leading-none mb-1">Security Status</p>
                            <p className="text-xs font-black text-green-500 uppercase leading-none">AES-256 Encrypted</p>
                        </div>
                    </motion.div>
                </div>

                <div className="grid lg:grid-cols-12 gap-12 items-start">
                    <motion.div
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        className="lg:col-span-8 space-y-8"
                    >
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

                        {/* Quick presets — internal links, the invoice is always built here. */}
                        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-5 space-y-3">
                            <div className="flex items-center gap-2 text-[11px] font-black uppercase tracking-widest text-amber-400">
                                <Zap className="w-3.5 h-3.5 fill-current" />
                                {isAr ? 'اختيار سريع للباقة' : 'Quick plan presets'}
                            </div>
                            <div className="grid sm:grid-cols-3 gap-2">
                                {(['digital', 'bundle', 'coaching'] as const).map((planId) => (
                                    <button
                                        key={planId}
                                        type="button"
                                        onClick={() => cart.reset([{ tierId: planId, quantity: 1 }])}
                                        className="py-3 px-3 rounded-xl text-[11px] font-black uppercase tracking-widest border border-amber-500/40 text-amber-300 hover:bg-amber-500/20 hover:border-amber-500/80 transition-all text-center"
                                    >
                                        {isAr ? KASHIER_PAYMENT_PAGES[planId].nameAr : KASHIER_PAYMENT_PAGES[planId].nameEn}
                                    </button>
                                ))}
                            </div>
                            <p className="text-[10px] text-zinc-500 font-bold leading-relaxed">
                                {isAr
                                    ? 'الموقع ينشئ الفاتورة المجمعة أولًا، ثم تُفتح بوابة الدفع لتحصيل إجماليها.'
                                    : 'The site builds the combined invoice first, then the gateway opens to collect its total.'}
                            </p>
                        </div>

                        {!isEg && showDirectServices && <DirectServicesCheckoutSection isAr={isAr} />}

                        <div className="space-y-6">
                            <h3 className="text-xl font-black text-white flex items-center gap-2">
                                <span className="text-gold-500">03.</span>
                                {isAr ? 'بيانات الدفع وإتمام الطلب' : 'Payment & Order Completion'}
                            </h3>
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
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ x: 20, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        className="lg:col-span-4 lg:sticky lg:top-32"
                    >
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
                    </motion.div>
                </div>
            </div>
        </div>
    );
};

export default CheckoutPage;
