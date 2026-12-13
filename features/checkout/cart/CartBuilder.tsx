'use client';

import React from 'react';
import { Check, Minus, Plus, Trash2 } from 'lucide-react';
import type { CartCurrency, CartProductId } from './catalog';
import { COACHING_ADDON, CONSULTATION_SERVICE, cartUnitPrice } from './catalog';
import type { CartController } from './useCart';

interface CartBuilderProps {
    cart: CartController;
    isAr: boolean;
    isEg: boolean;
    currency: CartCurrency;
    onRegionChange: (isEg: boolean) => void;
    bookLanguage: 'ar' | 'en';
    onBookLanguageChange: (language: 'ar' | 'en') => void;
    formatPrice: (amount: number) => string;
}

export const CartBuilder: React.FC<CartBuilderProps> = ({
    cart,
    isAr,
    isEg,
    currency,
    onRegionChange,
    bookLanguage,
    onBookLanguageChange,
    formatPrice,
}) => {
    const itemIds = cart.items.map((item) => item.tierId);
    const availableProducts = cart.products.filter((product) => !itemIds.includes(product.id));
    const addonPrice = cartUnitPrice(COACHING_ADDON.tierId, currency);
    const consultationPrice = cartUnitPrice(CONSULTATION_SERVICE.tierId, currency);

    const selectorClass = (active: boolean) =>
        `h-11 flex-1 rounded-xl border px-3 text-center ${
            active
                ? 'border-[#C4A76A] bg-[#1A1710] text-[#F5F3EE]'
                : 'border-[#2A2A2E] text-[#A3A19B] hover:border-[#3A3A3F] hover:text-[#EDEBE6]'
        }`;

    return (
        <div className="space-y-8">
            <section>
                <h3 className="ck-section-title mb-3">{isAr ? 'موقعك' : 'Your region'}</h3>
                <div className="flex gap-2">
                    <button type="button" onClick={() => onRegionChange(true)} aria-pressed={isEg} className={selectorClass(isEg)}>
                        {isAr ? 'داخل مصر (ج.م)' : 'Inside Egypt (EGP)'}
                    </button>
                    <button type="button" onClick={() => onRegionChange(false)} aria-pressed={!isEg} className={selectorClass(!isEg)}>
                        {isAr ? 'خارج مصر ($)' : 'Outside Egypt (USD)'}
                    </button>
                </div>
                <p className="ck-muted mt-2">
                    {isEg
                        ? (isAr ? 'كاشير أو إنستاباي، وشحن محلي ثابت.' : 'Kashier or InstaPay, with one flat local shipping rate.')
                        : (isAr ? 'Fourthwall بالدولار، وشحن دولي عبر DHL أو Shippo.' : 'Fourthwall in USD, with DHL or Shippo international shipping.')}
                </p>
            </section>

            <section>
                <div className="flex items-baseline justify-between mb-3">
                    <h3 className="ck-section-title">{isAr ? 'المنتجات' : 'Items'}</h3>
                    <span className="ck-muted">{cart.totals.itemCount}</span>
                </div>

                <div className="space-y-2">
                    {cart.items.length === 0 && (
                        <p className="ck-surface p-6 text-center ck-muted">
                            {isAr ? 'الفاتورة فارغة — أضف منتجًا للمتابعة.' : 'Your invoice is empty — add a product to continue.'}
                        </p>
                    )}

                    {cart.items.map((item) => {
                        const product = cart.products.find((entry) => entry.id === item.tierId);
                        if (!product) return null;
                        const unit = cartUnitPrice(product.tierId, currency);
                        return (
                            <div key={item.tierId} className="ck-surface p-4">
                                <div className="flex items-start justify-between gap-4">
                                    <div className="min-w-0">
                                        <p className="text-[#EDEBE6]">
                                            {isAr ? product.nameAr : product.nameEn}
                                        </p>
                                        <p className="ck-muted mt-1">
                                            {isAr ? product.taglineAr : product.taglineEn}
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => cart.removeItem(item.tierId)}
                                        aria-label={isAr ? 'إزالة المنتج' : 'Remove item'}
                                        className="text-[#7C7A75] hover:text-[#C97A6D] p-1 shrink-0"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>

                                <div className="flex items-center justify-between gap-4 mt-4">
                                    <div className="flex items-center gap-2">
                                        <button
                                            type="button"
                                            aria-label={isAr ? 'تقليل الكمية' : 'Decrease quantity'}
                                            onClick={() => cart.setQuantity(item.tierId, item.quantity - 1)}
                                            disabled={item.quantity <= 1}
                                            className="w-8 h-8 rounded-lg border border-[#2A2A2E] text-[#A3A19B] disabled:opacity-30 flex items-center justify-center"
                                        >
                                            <Minus className="w-3.5 h-3.5" />
                                        </button>
                                        <span className="w-6 text-center text-[#EDEBE6]">{item.quantity}</span>
                                        <button
                                            type="button"
                                            aria-label={isAr ? 'زيادة الكمية' : 'Increase quantity'}
                                            onClick={() => cart.setQuantity(item.tierId, item.quantity + 1)}
                                            className="w-8 h-8 rounded-lg border border-[#2A2A2E] text-[#A3A19B] flex items-center justify-center"
                                        >
                                            <Plus className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                    <div className="text-end">
                                        <p className="ck-muted">{formatPrice(unit)} × {item.quantity}</p>
                                        <p className="text-[#EDEBE6] mt-0.5">{formatPrice(unit * item.quantity)}</p>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {availableProducts.length > 0 && (
                    <div className="mt-4">
                        <p className="ck-muted mb-2">{isAr ? 'أضف منتجًا آخر لنفس الفاتورة' : 'Add another product to this invoice'}</p>
                        <div className="grid sm:grid-cols-2 gap-2">
                            {availableProducts.map((product) => (
                                <button
                                    key={product.id}
                                    type="button"
                                    onClick={() => cart.addItem(product.id)}
                                    className="ck-secondary justify-between px-3"
                                >
                                    <span className="text-start">
                                        <span className="block text-[#EDEBE6]">{isAr ? product.nameAr : product.nameEn}</span>
                                        <span className="block ck-muted">{formatPrice(cartUnitPrice(product.tierId, currency))}</span>
                                    </span>
                                    <Plus className="w-4 h-4" />
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </section>

            <section>
                <h3 className="ck-section-title mb-3">{isAr ? 'لغة الكتاب' : 'Book language'}</h3>
                <div className="flex gap-2">
                    {(['ar', 'en'] as const).map((language) => (
                        <button
                            key={language}
                            type="button"
                            onClick={() => onBookLanguageChange(language)}
                            aria-pressed={bookLanguage === language}
                            className={selectorClass(bookLanguage === language)}
                        >
                            {language === 'ar' ? 'العربية' : 'English'}
                        </button>
                    ))}
                </div>
                <p className="ck-muted mt-2">
                    {isAr ? 'تُسجَّل اللغة مع بنود الفاتورة.' : 'The language is recorded on the invoice lines.'}
                </p>
            </section>

            <section>
                <h3 className="ck-section-title mb-3">{isAr ? 'خدمات إضافية' : 'Add-on services'}</h3>

                <div className="space-y-2">
                    {/* Consultation — the required line directly above the coaching add-on. */}
                    <label className="ck-surface p-4 flex items-start justify-between gap-4 cursor-pointer">
                        <span className="flex items-start gap-3 min-w-0">
                            <input
                                type="checkbox"
                                className="mt-1 w-4 h-4"
                                checked={cart.consultation}
                                onChange={cart.toggleConsultation}
                                aria-label={isAr ? 'إضافة جلسة استشارة' : 'Add consultation session'}
                            />
                            <span className="min-w-0">
                                <span className="block text-[#EDEBE6]">
                                    {isAr ? CONSULTATION_SERVICE.nameAr : CONSULTATION_SERVICE.nameEn}
                                </span>
                                <span className="block ck-muted mt-1">
                                    {isAr ? CONSULTATION_SERVICE.descriptionAr : CONSULTATION_SERVICE.descriptionEn}
                                </span>
                            </span>
                        </span>
                        <span className="text-[#EDEBE6] whitespace-nowrap">{formatPrice(consultationPrice)}</span>
                    </label>

                    {/* Coaching add-on */}
                    <label className="ck-surface p-4 flex items-start justify-between gap-4 cursor-pointer">
                        <span className="flex items-start gap-3 min-w-0">
                            <input
                                type="checkbox"
                                className="mt-1 w-4 h-4"
                                checked={cart.coachingAddon}
                                onChange={cart.toggleCoaching}
                                aria-label={isAr ? 'إضافة تدريب شخصي' : 'Add 1-on-1 coaching'}
                            />
                            <span className="min-w-0">
                                <span className="block text-[#EDEBE6]">
                                    {isAr ? COACHING_ADDON.nameAr : COACHING_ADDON.nameEn}
                                </span>
                                <span className="block ck-muted mt-1">
                                    {isAr ? COACHING_ADDON.descriptionAr : COACHING_ADDON.descriptionEn}
                                </span>
                                {cart.coachingAddon && (
                                    <span className="block ck-muted mt-1">
                                        {isAr
                                            ? 'سنطلب نتائج التحاليل وصور الجسم بعد الدفع.'
                                            : 'We will ask for bloodwork and physique photos after payment.'}
                                    </span>
                                )}
                            </span>
                        </span>
                        <span className="text-[#EDEBE6] whitespace-nowrap">{formatPrice(addonPrice)}</span>
                    </label>
                </div>
            </section>
        </div>
    );
};

export default CartBuilder;
