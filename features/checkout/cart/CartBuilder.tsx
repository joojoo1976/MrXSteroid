'use client';

import React from 'react';
import { AlertTriangle, Check, Crown, Globe, MessageCircle, Minus, Package, Plus, Smartphone, Trash2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '../../../shared/lib/utils';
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

const PRODUCT_ICONS: Record<CartProductId, React.ElementType> = {
    digital: Smartphone,
    bundle: Package,
    coaching: Crown,
};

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

    return (
        <div className="space-y-6">
            {/* ── 01. Region ──────────────────────────────────────────────── */}
            <div>
                <h3 className="text-xl font-black text-white flex items-center gap-2 mb-4">
                    <span className="text-gold-500">01.</span>
                    {isAr ? 'حدد موقعك الجغرافي' : 'Select Your Region'}
                </h3>
                <div className="grid grid-cols-2 gap-3 p-1.5 bg-black/50 rounded-2xl border border-zinc-800/60">
                    <button
                        type="button"
                        onClick={() => onRegionChange(true)}
                        aria-pressed={isEg}
                        className={cn(
                            'py-3 px-3 rounded-xl text-xs font-black transition-all duration-300 flex items-center justify-center gap-2',
                            isEg
                                ? 'bg-gold-500 text-black shadow-lg shadow-gold-500/30'
                                : 'text-zinc-400 hover:text-white hover:bg-white/5'
                        )}
                    >
                        <span className="text-lg">🇪🇬</span>
                        <span>{isAr ? 'داخل مصر (ج.م)' : 'Inside Egypt (EGP)'}</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => onRegionChange(false)}
                        aria-pressed={!isEg}
                        className={cn(
                            'py-3 px-3 rounded-xl text-xs font-black transition-all duration-300 flex items-center justify-center gap-2',
                            !isEg
                                ? 'bg-gold-500 text-black shadow-lg shadow-gold-500/30'
                                : 'text-zinc-400 hover:text-white hover:bg-white/5'
                        )}
                    >
                        <Globe className="w-4 h-4" />
                        <span>{isAr ? 'خارج مصر / العالم ($)' : 'Outside Egypt / Global ($)'}</span>
                    </button>
                </div>
                <p className="text-[10px] text-zinc-500 font-bold mt-2 leading-relaxed">
                    {isEg
                        ? (isAr
                            ? 'الدفع داخل مصر: كاشير أو إنستاباي، والأسعار بالجنيه المصري مع شحن محلي ثابت 199 ج.م.'
                            : 'Egypt checkout: Kashier or InstaPay, priced in EGP with one flat local shipping rate.')
                        : (isAr
                            ? 'الدفع خارج مصر: متجر Fourthwall بالدولار للنسخ الورقية والرقمية، مع شحن دولي عبر DHL/Shippo.'
                            : 'Global checkout: Fourthwall storefront in USD for print/digital editions, with DHL/Shippo international shipping.')}
                </p>
            </div>

            {/* ── 02. Cart items ─────────────────────────────────────────── */}
            <div>
                <h3 className="text-xl font-black text-white flex items-center gap-2 mb-4">
                    <span className="text-gold-500">02.</span>
                    {isAr ? 'منتجات الفاتورة' : 'Invoice Items'}
                    <span className="ms-1 text-[10px] font-black text-zinc-500 bg-white/5 border border-white/10 rounded-full px-2 py-0.5">
                        {cart.totals.itemCount}
                    </span>
                </h3>

                <div className="space-y-3">
                    {cart.items.length === 0 && (
                        <div className="rounded-2xl border-2 border-dashed border-zinc-800 p-8 text-center">
                            <p className="text-sm font-black text-zinc-400">
                                {isAr ? 'الفاتورة فارغة — أضف منتجًا للمتابعة' : 'Your invoice is empty — add a product to continue'}
                            </p>
                        </div>
                    )}

                    {cart.items.map((item) => {
                        const product = cart.products.find((entry) => entry.id === item.tierId);
                        if (!product) return null;
                        const Icon = PRODUCT_ICONS[product.id];
                        const unit = cartUnitPrice(product.tierId, currency);
                        return (
                            <motion.div
                                key={item.tierId}
                                layout
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="rounded-2xl border-2 border-zinc-800 bg-zinc-900/50 p-4"
                            >
                                <div className="flex items-start gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-gold-500/15 text-gold-400 flex items-center justify-center shrink-0">
                                        <Icon className="w-5 h-5" />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <h4 className="font-black text-white text-sm leading-tight">
                                                    {isAr ? product.nameAr : product.nameEn}
                                                </h4>
                                                <p className="text-[11px] text-zinc-400 font-medium mt-0.5">
                                                    {isAr ? product.taglineAr : product.taglineEn}
                                                </p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => cart.removeItem(item.tierId)}
                                                aria-label={isAr ? 'إزالة المنتج' : 'Remove item'}
                                                className="text-zinc-500 hover:text-red-400 transition-colors shrink-0 p-1"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>

                                        <div className="flex flex-wrap items-center justify-between gap-3 mt-3">
                                            <div className="flex items-center gap-3 bg-black rounded-lg p-1 border border-zinc-800">
                                                <button
                                                    type="button"
                                                    aria-label={isAr ? 'تقليل الكمية' : 'Decrease quantity'}
                                                    onClick={() => cart.setQuantity(item.tierId, item.quantity - 1)}
                                                    disabled={item.quantity <= 1}
                                                    className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-zinc-800 text-zinc-300 disabled:opacity-30 transition-colors"
                                                >
                                                    <Minus className="w-3.5 h-3.5" />
                                                </button>
                                                <span className="w-6 text-center font-black text-white text-sm">{item.quantity}</span>
                                                <button
                                                    type="button"
                                                    aria-label={isAr ? 'زيادة الكمية' : 'Increase quantity'}
                                                    onClick={() => cart.setQuantity(item.tierId, item.quantity + 1)}
                                                    className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-zinc-800 text-white transition-colors"
                                                >
                                                    <Plus className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                            <div className="text-end">
                                                <p className="text-[10px] text-zinc-500 font-bold">
                                                    {formatPrice(unit)} × {item.quantity}
                                                </p>
                                                <p className="text-base font-black text-gold-400 leading-tight">
                                                    {formatPrice(unit * item.quantity)}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>

                {/* Add another product */}
                {availableProducts.length > 0 && (
                    <div className="mt-4">
                        <p className="text-[10px] font-black uppercase tracking-widest text-zinc-500 mb-2">
                            {isAr ? 'أضف منتجًا آخر لنفس الفاتورة' : 'Add another product to this invoice'}
                        </p>
                        <div className="grid sm:grid-cols-2 gap-2">
                            {availableProducts.map((product) => (
                                <button
                                    key={product.id}
                                    type="button"
                                    onClick={() => cart.addItem(product.id)}
                                    className="group flex items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-black/30 hover:border-gold-500/60 hover:bg-gold-500/5 px-3 py-2.5 text-start transition-all"
                                >
                                    <span className="min-w-0">
                                        <span className="block text-xs font-black text-white truncate">
                                            {isAr ? product.nameAr : product.nameEn}
                                        </span>
                                        <span className="block text-[10px] text-zinc-500 font-bold">
                                            {formatPrice(cartUnitPrice(product.tierId, currency))}
                                        </span>
                                    </span>
                                    <span className="w-7 h-7 rounded-lg bg-zinc-800 group-hover:bg-gold-500 group-hover:text-black text-zinc-300 flex items-center justify-center transition-colors shrink-0">
                                        <Plus className="w-4 h-4" />
                                    </span>
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* ── 02b. Book language ─────────────────────────────────────── */}
            <div>
                <h3 className="text-xl font-black text-white flex items-center gap-2 mb-3">
                    <span className="text-gold-500">02b.</span>
                    {isAr ? 'لغة الكتاب' : 'Book Language'}
                </h3>
                <div className="grid grid-cols-2 gap-3 p-1.5 bg-black/50 rounded-2xl border border-zinc-800/60">
                    {(['ar', 'en'] as const).map((language) => (
                        <button
                            key={language}
                            type="button"
                            onClick={() => onBookLanguageChange(language)}
                            aria-pressed={bookLanguage === language}
                            className={cn(
                                'py-3 px-3 rounded-xl text-xs font-black transition-all duration-300 flex items-center justify-center gap-2',
                                bookLanguage === language
                                    ? 'bg-gold-500 text-black shadow-lg shadow-gold-500/30'
                                    : 'text-zinc-400 hover:text-white hover:bg-white/5'
                            )}
                        >
                            <span>{language === 'ar' ? '🇪🇬' : '🇬🇧'}</span>
                            <span>{language === 'ar' ? 'العربية' : 'English'}</span>
                        </button>
                    ))}
                </div>
                <p className="text-[10px] text-zinc-500 font-bold mt-2">
                    {isAr
                        ? 'تُسلَّم كل نسخة كتاب باللغة المختارة، وتُسجَّل مع بنود الفاتورة.'
                        : 'Every book line is delivered in the selected language and recorded on the invoice.'}
                </p>
            </div>

            {/* ── 02c. Services — consultation sits directly above coaching ── */}
            <div>
                <h3 className="text-xl font-black text-white flex items-center gap-2 mb-3">
                    <span className="text-gold-500">02c.</span>
                    {isAr ? 'خدمات إضافية' : 'Add-on Services'}
                </h3>

                <div className="space-y-3">
                    {/* Consultation — the required line above the coaching add-on. */}
                    <div className="rounded-xl border border-blue-500/30 bg-blue-500/5 p-4">
                        <label className="flex items-start justify-between gap-4 cursor-pointer">
                            <div className="flex items-start gap-3">
                                <span
                                    className={cn(
                                        'mt-0.5 w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-all',
                                        cart.consultation
                                            ? 'bg-blue-500 border-blue-500'
                                            : 'border-zinc-500'
                                    )}
                                >
                                    {cart.consultation && <Check className="w-3.5 h-3.5 text-white" />}
                                </span>
                                <span>
                                    <span className="flex items-center gap-2 flex-wrap">
                                        <span className="font-black text-white text-sm">
                                            {isAr ? CONSULTATION_SERVICE.nameAr : CONSULTATION_SERVICE.nameEn}
                                        </span>
                                        <span className="text-[9px] font-black uppercase tracking-widest bg-blue-500/20 text-blue-300 px-1.5 py-0.5 rounded border border-blue-500/20">
                                            {isAr ? 'قبل الإشراف' : 'Pre-approval'}
                                        </span>
                                    </span>
                                    <span className="block text-[11px] text-zinc-400 font-medium leading-relaxed mt-1">
                                        {isAr ? CONSULTATION_SERVICE.descriptionAr : CONSULTATION_SERVICE.descriptionEn}
                                    </span>
                                </span>
                            </div>
                            <span className="text-end shrink-0">
                                <span className="block text-base font-black text-blue-300 whitespace-nowrap">
                                    {formatPrice(consultationPrice)}
                                </span>
                                <span className="text-[9px] text-zinc-500 uppercase tracking-widest">
                                    {isAr ? 'لكل جلسة' : '/ session'}
                                </span>
                            </span>
                            <input
                                type="checkbox"
                                className="sr-only"
                                checked={cart.consultation}
                                onChange={cart.toggleConsultation}
                                aria-label={isAr ? 'إضافة جلسة استشارة' : 'Add consultation session'}
                            />
                        </label>
                    </div>

                    {/* Coaching add-on */}
                    <div className="rounded-xl border border-gold-500/30 bg-zinc-900/50 p-4">
                        <label className="flex items-start justify-between gap-4 cursor-pointer">
                            <div className="flex items-start gap-3">
                                <span
                                    className={cn(
                                        'mt-0.5 w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-all',
                                        cart.coachingAddon
                                            ? 'bg-gold-500 border-gold-500'
                                            : 'border-zinc-500'
                                    )}
                                >
                                    {cart.coachingAddon && <Check className="w-3.5 h-3.5 text-black" />}
                                </span>
                                <span>
                                    <span className="flex items-center gap-2 flex-wrap">
                                        <span className="font-black text-white text-sm">
                                            {isAr ? COACHING_ADDON.nameAr : COACHING_ADDON.nameEn}
                                        </span>
                                        <span className="text-[9px] font-black uppercase tracking-widest bg-gold-500/20 text-gold-400 px-1.5 py-0.5 rounded border border-gold-500/20">
                                            VIP
                                        </span>
                                    </span>
                                    <span className="block text-[11px] text-zinc-400 font-medium leading-relaxed mt-1">
                                        {isAr ? COACHING_ADDON.descriptionAr : COACHING_ADDON.descriptionEn}
                                    </span>
                                </span>
                            </div>
                            <span className="text-end shrink-0">
                                <span className="block text-base font-black text-gold-400 whitespace-nowrap">
                                    {formatPrice(addonPrice)}
                                </span>
                                <span className="text-[9px] text-zinc-500 uppercase tracking-widest">
                                    {isAr ? 'لكل دورة' : '/ cycle'}
                                </span>
                            </span>
                            <input
                                type="checkbox"
                                className="sr-only"
                                checked={cart.coachingAddon}
                                onChange={cart.toggleCoaching}
                                aria-label={isAr ? 'إضافة تدريب شخصي' : 'Add 1-on-1 coaching'}
                            />
                        </label>

                        <div className="mt-3 pt-3 border-t border-zinc-800 flex items-start gap-2 text-[11px] text-amber-500 font-bold">
                            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                            <span>
                                {isAr
                                    ? 'تنبيه: سيتطلب تحميل نتائج التحاليل وصور الجسم الحالية بعد الدفع.'
                                    : 'Note: You will need to upload bloodwork results and physique photos after payment.'}
                            </span>
                        </div>
                    </div>

                    <p className="flex items-start gap-2 text-[10px] text-zinc-500 font-bold leading-relaxed">
                        <MessageCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        {isAr
                            ? 'الجلسة الاستشارية اختيارية وقبل الموافقة على الإشراف، والتدريب الشخصي إضافة على منتج الكتاب.'
                            : 'The consultation is optional and precedes cycle approval; coaching is an add-on to a book product.'}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default CartBuilder;
