'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
    CheckCircle2,
    FileText,
    Link2,
    Lock,
    Minus,
    Plus,
    ShieldCheck,
    ShoppingCart,
    Trash2,
} from 'lucide-react';
import {
    EGYPT_SHIPPING_MINOR,
    REBUILD_CATALOG,
    formatMinor,
    type RebuildCurrency,
    type RebuildSku,
    type TaxBasis,
} from '../../../server/payments/minorUnits';
import {
    GOVERNORATE_SLA_TABLE,
    getGovernorateDeliveryEstimate,
} from '../../../server/shipping/governorateSla';
import { planSplitOrders } from '../../../server/payments/orderStateMachine';
import { CHECKOUT_COPY } from './i18n';
import { emitCheckoutEvent } from './analytics';

export interface TrustFlags {
    ssl256: boolean;
    noCardStorage: boolean;
    kashier: boolean;
    instapay: boolean;
}

interface CheckoutRebuildClientProps {
    sessionTtlSeconds: number;
    trustFlags: TrustFlags;
    merchantTaxConfigured: boolean;
    merchantTaxBasis: TaxBasis | null;
}

interface CartEntry {
    sku: RebuildSku;
    quantity: number;
}

interface LockResponse {
    success: boolean;
    parentOrderRef?: string;
    state?: string;
    error?: string;
    code?: string;
    explainerAr?: string;
    sessionExpiresAt?: string;
    sessionTtlSeconds?: number;
    legalEntitySnapshot?: {
        legalName: string;
        taxRegistrationNumber: string | null;
        address: string;
        taxBasis: TaxBasis;
    };
    split?: {
        isSplit: boolean;
        explanationAr: string;
        children: Array<{ childRef: string; gateway: string; currency: RebuildCurrency; labelAr: string }>;
    };
    children?: Array<{
        childRef: string;
        gateway: string;
        currency: RebuildCurrency;
        sequence: number;
        labelAr: string;
        subtotalMinor: number;
        shippingMinor: number;
        taxTotalMinor: number;
        totalMinor: number;
        taxBasis: TaxBasis;
        taxByRate: Array<{ rateBps: number; taxBasis: TaxBasis; taxableBaseMinor: number; taxMinor: number }>;
        staticPaymentLink?: string;
    }>;
}

const ALL_SKUS: RebuildSku[] = ['digital', 'bundle', 'coaching', 'coaching_addon', 'consultation'];
const copy = CHECKOUT_COPY.ar;

export default function CheckoutRebuildClient({
    sessionTtlSeconds,
    trustFlags,
    merchantTaxConfigured,
    merchantTaxBasis,
}: CheckoutRebuildClientProps) {
    const [region, setRegion] = useState<'EG' | 'GLOBAL'>('EG');
    const [egyptMethod, setEgyptMethod] = useState<'kashier' | 'instapay'>('kashier');
    const [cart, setCart] = useState<CartEntry[]>([{ sku: 'digital', quantity: 1 }]);
    const [step, setStep] = useState<1 | 2 | 3>(1);

    // Guest-first buyer fields (each asked once, autocomplete enabled)
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [countryCode, setCountryCode] = useState('EG');
    const [governorate, setGovernorate] = useState('cairo');
    const [address, setAddress] = useState('');
    const [digitalConsent, setDigitalConsent] = useState(false);

    // Errors & submission state
    const [fieldErrors, setFieldErrors] = useState<Array<{ id: string; message: string }>>([]);
    const [serverError, setServerError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [lockedOrder, setLockedOrder] = useState<LockResponse | null>(null);
    const [shareInvoiceUrl, setShareInvoiceUrl] = useState<string | null>(null);
    const [savedCartUrl, setSavedCartUrl] = useState<string | null>(null);

    // InstaPay proof upload state
    const [instapayRef, setInstapayRef] = useState('');
    const [instapayProofStatus, setInstapayProofStatus] = useState<string | null>(null);

    // Quiet 30-minute session timer + single 5-minute warning (Element #4)
    const [secondsLeft, setSecondsLeft] = useState(sessionTtlSeconds);
    const warnedAt5Ref = useRef(false);
    const [show5MinWarning, setShow5MinWarning] = useState(false);
    const sessionExpired = secondsLeft <= 0;
    const errorSummaryRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        emitCheckoutEvent({ event: 'checkout_view', region });
    }, [region]);

    useEffect(() => {
        if (secondsLeft <= 0) return;
        const timer = window.setInterval(() => {
            setSecondsLeft((prev) => {
                const next = Math.max(0, prev - 1);
                if (next <= 300 && next > 0 && !warnedAt5Ref.current) {
                    warnedAt5Ref.current = true;
                    setShow5MinWarning(true);
                }
                return next;
            });
        }, 1000);
        return () => window.clearInterval(timer);
    }, [secondsLeft > 0]);

    const currency: RebuildCurrency = region === 'EG' ? 'EGP' : 'USD';
    const hasPhysical = useMemo(
        () => cart.some((item) => REBUILD_CATALOG[item.sku].shippable),
        [cart]
    );
    const itemCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);

    // Display preview totals computed in minor units from canonical catalog (server re-computes & owns truth)
    const previewTotals = useMemo(() => {
        const productsMinor = cart.reduce((sum, entry) => {
            const def = REBUILD_CATALOG[entry.sku];
            const unit = currency === 'EGP' ? def.egpMinor : def.usdMinor;
            return sum + unit * entry.quantity;
        }, 0);
        const shippingMinor = currency === 'EGP' && hasPhysical ? EGYPT_SHIPPING_MINOR : 0;
        const lockedTaxMinor = lockedOrder?.children?.reduce((s, c) => s + c.taxTotalMinor, 0) ?? 0;
        const lockedBasis: TaxBasis | null = lockedOrder?.children?.[0]?.taxBasis ?? merchantTaxBasis;
        const totalMinor = lockedOrder?.children
            ? lockedOrder.children.reduce((s, c) => s + c.totalMinor, 0)
            : productsMinor + shippingMinor;
        return { productsMinor, shippingMinor, taxMinor: lockedTaxMinor, taxBasis: lockedBasis, totalMinor };
    }, [cart, currency, hasPhysical, lockedOrder, merchantTaxBasis]);

    const splitPreview = useMemo(() => {
        if (cart.length === 0) return null;
        return planSplitOrders({
            parentOrderRef: 'PREVIEW',
            region,
            egyptMethod,
            items: cart,
        });
    }, [cart, region, egyptMethod]);

    const deliveryEstimate = useMemo(
        () => (region === 'EG' ? getGovernorateDeliveryEstimate(governorate) : null),
        [region, governorate]
    );

    const updateQuantity = (sku: RebuildSku, delta: number) => {
        setCart((prev) => {
            const existing = prev.find((i) => i.sku === sku);
            if (!existing && delta > 0) return [...prev, { sku, quantity: 1 }];
            if (!existing) return prev;
            const nextQty = existing.quantity + delta;
            if (nextQty <= 0) return prev.filter((i) => i.sku !== sku);
            return prev.map((i) => (i.sku === sku ? { ...i, quantity: Math.min(99, nextQty) } : i));
        });
        setLockedOrder(null);
    };

    const removeSku = (sku: RebuildSku) => {
        setCart((prev) => prev.filter((i) => i.sku !== sku));
        setLockedOrder(null);
    };

    const restoreSession = () => {
        setSecondsLeft(sessionTtlSeconds);
        warnedAt5Ref.current = false;
        setShow5MinWarning(false);
        setLockedOrder(null);
        setServerError(null);
    };

    const handleSaveCart = async () => {
        try {
            const res = await fetch('/api/checkout/save-cart', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ region, items: cart }),
            });
            const data = (await res.json()) as { success: boolean; restoreUrl?: string; error?: string };
            if (data.success && data.restoreUrl) {
                setSavedCartUrl(data.restoreUrl);
            } else {
                setServerError(data.error || 'تعذّر حفظ رابط السلة حالياً.');
            }
        } catch {
            setServerError('تعذّر حفظ رابط السلة حالياً.');
        }
    };

    const validateForm = (): Array<{ id: string; message: string }> => {
        const errs: Array<{ id: string; message: string }> = [];
        if (cart.length === 0) errs.push({ id: 'cart-section', message: 'أضف منتجاً واحداً على الأقل.' });
        if (fullName.trim().length < 2) errs.push({ id: 'field-fullName', message: 'الاسم الكامل مطلوب.' });
        if (!/^\S+@\S+\.\S+$/.test(email.trim())) errs.push({ id: 'field-email', message: 'أدخل بريداً إلكترونياً صحيحاً.' });
        if (phone.trim().length < 8) errs.push({ id: 'field-phone', message: 'أدخل رقم هاتف صحيح.' });
        if (hasPhysical && region === 'EG' && !governorate) {
            errs.push({ id: 'field-governorate', message: 'اختر المحافظة لحساب مدة التوصيل.' });
        }
        if (hasPhysical && address.trim().length < 5) {
            errs.push({ id: 'field-address', message: 'أدخل عنوان التوصيل بالتفصيل.' });
        }
        if (!digitalConsent) {
            errs.push({ id: 'field-digital-consent', message: copy.guarantees.consentRequired });
        }
        return errs;
    };

    const handleLockAndProceed = async (e: React.FormEvent) => {
        e.preventDefault();
        setServerError(null);
        const errs = validateForm();
        setFieldErrors(errs);
        if (errs.length > 0) {
            errorSummaryRef.current?.focus();
            emitCheckoutEvent({ event: 'payment_failed', code: 'VALIDATION_FAILED' });
            return;
        }
        if (sessionExpired) {
            setServerError(copy.session.expiredBody);
            return;
        }

        setIsSubmitting(true);
        try {
            const idempotencyKey =
                typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
                    ? crypto.randomUUID()
                    : `mrx-${Date.now()}`;

            const res = await fetch('/api/checkout/lock', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    region,
                    egyptMethod: region === 'EG' ? egyptMethod : undefined,
                    countryCode: region === 'EG' ? 'EG' : (countryCode || 'US'),
                    governorate: region === 'EG' ? governorate : null,
                    email: email.trim(),
                    fullName: fullName.trim(),
                    phone: phone.trim(),
                    items: cart,
                    digitalDeliveryConsent: digitalConsent,
                    idempotencyKey,
                }),
            });

            const data = (await res.json()) as LockResponse;
            if (!res.ok || !data.success) {
                setServerError(data.error || copy.invoice.taxUnconfigured);
                emitCheckoutEvent({ event: 'payment_failed', code: data.code || 'LOCK_FAILED' });
                return;
            }

            setLockedOrder(data);
            setStep(3);
            emitCheckoutEvent({ event: 'step_complete', step: 2 });
            emitCheckoutEvent({
                event: 'payment_initiated',
                parentOrderRef: data.parentOrderRef || '',
                gateway: data.children?.[0]?.gateway || 'unknown',
                amountMinor: data.children?.[0]?.totalMinor || 0,
                currency,
            });
        } catch {
            setServerError('تعذّر الاتصال بالخادم لتثبيت الطلب. أعد المحاولة.');
            emitCheckoutEvent({ event: 'payment_failed', code: 'NETWORK_ERROR' });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleShareInvoiceLink = async () => {
        if (!lockedOrder?.parentOrderRef) return;
        try {
            const res = await fetch(`/api/order/${encodeURIComponent(lockedOrder.parentOrderRef)}/invoice-link`);
            const data = (await res.json()) as { success: boolean; shareUrl?: string };
            if (data.success && data.shareUrl) setShareInvoiceUrl(data.shareUrl);
        } catch {
            setServerError('تعذّر إنشاء رابط الفاتورة.');
        }
    };

    const handlePrintPdfInvoice = () => {
        if (!lockedOrder || typeof window === 'undefined') return;
        const win = window.open('', '_blank', 'width=820,height=900');
        if (!win) return;
        const entity = lockedOrder.legalEntitySnapshot;
        const rows = (lockedOrder.children ?? [])
            .map(
                (child) => `
                <h3>${child.labelAr} — ${child.childRef}</h3>
                <p>المجموع الفرعي: ${formatMinor(child.subtotalMinor, child.currency, 'ar')} | الشحن: ${formatMinor(child.shippingMinor, child.currency, 'ar')} | الضريبة: ${formatMinor(child.taxTotalMinor, child.currency, 'ar')} | الإجمالي: <strong>${formatMinor(child.totalMinor, child.currency, 'ar')}</strong></p>
                ${child.taxByRate.map((t) => `<p style="font-size:12px;color:#555">نسبة ${(t.rateBps / 100).toFixed(2)}% (${t.taxBasis === 'inclusive' ? copy.invoice.taxInclusiveLabel : copy.invoice.taxExclusiveLabel}): قاعدة ${formatMinor(t.taxableBaseMinor, child.currency, 'ar')} — ضريبة ${formatMinor(t.taxMinor, child.currency, 'ar')}</p>`).join('')}
            `
            )
            .join('<hr/>');
        win.document.write(`<html lang="ar" dir="rtl"><head><title>فاتورة ${lockedOrder.parentOrderRef}</title></head><body style="font-family:Tahoma,Arial,sans-serif;padding:32px;line-height:1.7">
            <h1>فاتورة إلكترونية — ${lockedOrder.parentOrderRef}</h1>
            <p><strong>${entity?.legalName || ''}</strong></p>
            <p>${entity?.address || ''}</p>
            ${entity?.taxRegistrationNumber ? `<p>الرقم الضريبي: ${entity.taxRegistrationNumber}</p>` : ''}
            <hr/>${rows}
            <p style="margin-top:24px;font-size:12px;color:#555">رد الدعم خلال 24 ساعة: foryoutalk@gmail.com</p>
        </body></html>`);
        win.document.close();
        win.print();
    };

    const handleSubmitInstapayProof = async () => {
        if (!lockedOrder?.parentOrderRef || instapayRef.trim().length < 4) {
            setInstapayProofStatus('أدخل مرجع تحويل إنستاباي صحيح (4 أحرف على الأقل).');
            return;
        }
        try {
            const res = await fetch(`/api/orders/${encodeURIComponent(lockedOrder.parentOrderRef)}/instapay-proof`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ referenceCode: instapayRef.trim() }),
            });
            const data = (await res.json()) as { success: boolean; messageAr?: string; error?: string };
            setInstapayProofStatus(data.success ? (data.messageAr || 'تم حفظ المرجع.') : (data.error || 'تعذّر حفظ المرجع.'));
        } catch {
            setInstapayProofStatus('تعذّر إرسال المرجع حالياً.');
        }
    };

    const minutesLeft = Math.floor(secondsLeft / 60);
    const remSeconds = String(secondsLeft % 60).padStart(2, '0');
    const liveExplainer = `إجماليك ${formatMinor(previewTotals.totalMinor, currency, 'ar')} — منتجات ${formatMinor(previewTotals.productsMinor, currency, 'ar')} + شحن ${formatMinor(previewTotals.shippingMinor, currency, 'ar')}، بدون أي رسوم مخفية`;

    return (
        <div dir="rtl" className="min-h-screen bg-[#0E0E10] text-[#EDEBE6] pb-28 md:pb-12">
            {/* Header with live cart count (Element #10) */}
            <header className="border-b border-[#26262A] bg-[#111113]">
                <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
                    <div>
                        <h1 className="text-lg font-bold">{copy.pageTitle}</h1>
                        <p className="text-xs text-[#A3A19B]">{copy.samePageInvoiceLine}</p>
                    </div>
                    <div className="inline-flex items-center gap-2 rounded-lg border border-[#2A2A2E] px-3 py-1.5" aria-label={`عدد المنتجات في السلة: ${itemCount}`}>
                        <ShoppingCart className="w-4 h-4 text-[#EDEBE6]" aria-hidden="true" />
                        <span className="text-sm font-semibold tabular-nums">{itemCount}</span>
                    </div>
                </div>
            </header>

            <main className="max-w-5xl mx-auto px-4 py-6 space-y-6">
                {/* Element #1: Step bar */}
                <nav aria-label="خطوات إتمام الطلب" className="flex flex-wrap items-center justify-center gap-3 rounded-xl border border-[#26262A] bg-[#141417] p-3 text-sm">
                    <span className={step === 1 ? 'font-bold text-[#EDEBE6]' : 'text-[#A3A19B]'}>{copy.steps.select}</span>
                    <span aria-hidden="true" className="text-[#7C7A75]">←</span>
                    <span className={step === 2 ? 'font-bold text-[#EDEBE6]' : 'text-[#A3A19B]'}>{copy.steps.details}</span>
                    <span aria-hidden="true" className="text-[#7C7A75]">←</span>
                    <span className={step === 3 ? 'font-bold text-[#EDEBE6]' : 'text-[#A3A19B]'}>{copy.steps.pay}</span>
                </nav>

                {/* Element #4: Quiet session validity notice + single 5-min warning + restore */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#26262A] bg-[#141417] px-4 py-2.5 text-xs text-[#A3A19B]">
                    <span>
                        {copy.session.notice} ({minutesLeft}:{remSeconds})
                    </span>
                    <button
                        type="button"
                        onClick={handleSaveCart}
                        className="underline underline-offset-4 hover:text-[#EDEBE6] transition-colors duration-150"
                    >
                        {copy.session.saveCartBtn}
                    </button>
                </div>

                {show5MinWarning && !sessionExpired && (
                    <div role="status" className="rounded-xl border border-[#3A3A3F] bg-[#1A1A1F] p-3 text-sm text-[#EDEBE6]">
                        {copy.session.warning5Min}
                    </div>
                )}

                {sessionExpired && (
                    <div role="alert" className="rounded-xl border border-[#C97A6D] bg-[#1A1211] p-4 space-y-2">
                        <p className="font-bold text-[#C97A6D]">{copy.session.expiredTitle}</p>
                        <p className="text-sm text-[#EDEBE6]">{copy.session.expiredBody}</p>
                        <button
                            type="button"
                            onClick={restoreSession}
                            className="rounded-lg border border-[#3A3A3F] px-4 py-2 text-sm hover:bg-[#1E1E24] transition-colors duration-150"
                        >
                            {copy.session.restoreBtn}
                        </button>
                    </div>
                )}

                {savedCartUrl && (
                    <div className="rounded-xl border border-[#26262A] bg-[#141417] p-3 text-xs space-y-1">
                        <p className="text-[#EDEBE6]">{copy.session.savedCartNotice}</p>
                        <code className="block break-all text-[#A3A19B]" dir="ltr">{savedCartUrl}</code>
                    </div>
                )}

                {!merchantTaxConfigured && (
                    <div role="alert" className="rounded-xl border border-[#C97A6D] bg-[#1A1211] p-4 text-sm text-[#C97A6D]">
                        {copy.invoice.taxUnconfigured} — يرجى استكمال إعدادات التسجيل الضريبي وأساس الضريبة قبل فتح جلسات الدفع.
                    </div>
                )}

                {/* Single WCAG error summary above form */}
                {fieldErrors.length > 0 && (
                    <div
                        ref={errorSummaryRef}
                        tabIndex={-1}
                        role="alert"
                        aria-labelledby="checkout-error-summary-title"
                        className="rounded-xl border border-[#C97A6D] bg-[#1A1211] p-4 space-y-2 focus:outline-none"
                    >
                        <h2 id="checkout-error-summary-title" className="font-bold text-[#C97A6D]">
                            {copy.form.errorSummaryTitle}
                        </h2>
                        <ul className="list-disc list-inside text-sm space-y-1">
                            {fieldErrors.map((err) => (
                                <li key={err.id}>
                                    <a href={`#${err.id}`} className="underline text-[#EDEBE6]">
                                        {err.message}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                {serverError && (
                    <div role="alert" className="rounded-xl border border-[#C97A6D] bg-[#1A1211] p-4 text-sm text-[#C97A6D]">
                        {serverError}
                    </div>
                )}

                {/* Persistent confirmation / tracking view (Element #9) */}
                {lockedOrder?.success && (
                    <section aria-label="تأكيد وتفاصيل الفاتورة" className="rounded-2xl border border-[#26262A] bg-[#141417] p-6 space-y-4">
                        <div className="flex items-start gap-3">
                            <CheckCircle2 className="w-6 h-6 text-[#EDEBE6] shrink-0 mt-0.5" aria-hidden="true" />
                            <div>
                                <h2 className="text-lg font-bold">{copy.confirmation.orderNumber}: {lockedOrder.parentOrderRef}</h2>
                                <p className="text-sm text-[#A3A19B]">{copy.confirmation.sentEmail} — {email}</p>
                            </div>
                        </div>

                        {lockedOrder.split?.isSplit && (
                            <p className="rounded-lg border border-[#2A2A2E] bg-[#0E0E10] p-3 text-sm text-[#EDEBE6]">
                                {lockedOrder.split.explanationAr}
                            </p>
                        )}

                        <div className="space-y-3">
                            {(lockedOrder.children ?? []).map((child) => (
                                <div key={child.childRef} className="rounded-xl border border-[#26262A] bg-[#0E0E10] p-4 space-y-2">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <span className="font-semibold">{child.labelAr}</span>
                                        <span className="text-xs text-[#A3A19B]">{child.childRef}</span>
                                    </div>
                                    <p className="text-sm text-[#A3A19B]">
                                        الإجمالي: <strong className="text-[#EDEBE6]">{formatMinor(child.totalMinor, child.currency, 'ar')}</strong>
                                        {child.taxTotalMinor > 0 && (
                                            <span className="ms-2">
                                                ({child.taxBasis === 'inclusive' ? copy.invoice.taxInclusiveLabel : copy.invoice.taxExclusiveLabel}: {formatMinor(child.taxTotalMinor, child.currency, 'ar')})
                                            </span>
                                        )}
                                    </p>
                                    {child.staticPaymentLink && (
                                        <a
                                            href={child.staticPaymentLink}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center justify-center rounded-lg bg-[#C4A76A] px-4 py-2 text-sm font-bold text-[#0E0E10] transition-opacity duration-150 hover:opacity-90"
                                        >
                                            المتابعة لبوابة Kashier لهذه الخطوة فقط
                                        </a>
                                    )}
                                </div>
                            ))}
                        </div>

                        {/* Element #8: PDF invoice + signed expiring summary link */}
                        <div className="flex flex-wrap gap-3 pt-2">
                            <button
                                type="button"
                                onClick={handlePrintPdfInvoice}
                                className="inline-flex items-center gap-2 rounded-lg border border-[#3A3A3F] px-4 py-2 text-sm hover:bg-[#1E1E24] transition-colors duration-150"
                            >
                                <FileText className="w-4 h-4" aria-hidden="true" />
                                {copy.invoice.pdfBtn}
                            </button>
                            <button
                                type="button"
                                onClick={handleShareInvoiceLink}
                                className="inline-flex items-center gap-2 rounded-lg border border-[#3A3A3F] px-4 py-2 text-sm hover:bg-[#1E1E24] transition-colors duration-150"
                            >
                                <Link2 className="w-4 h-4" aria-hidden="true" />
                                {copy.invoice.shareBtn}
                            </button>
                        </div>
                        {shareInvoiceUrl && (
                            <code className="block break-all text-xs text-[#A3A19B]" dir="ltr">{shareInvoiceUrl}</code>
                        )}

                        {/* InstaPay reference proof upload (Element #9) */}
                        {region === 'EG' && egyptMethod === 'instapay' && (
                            <div className="border-t border-[#26262A] pt-4 space-y-2">
                                <h3 className="font-semibold text-sm">{copy.confirmation.instapayHeading}</h3>
                                <div className="flex flex-wrap gap-2">
                                    <input
                                        type="text"
                                        value={instapayRef}
                                        onChange={(e) => setInstapayRef(e.target.value)}
                                        placeholder={copy.confirmation.instapayPlaceholder}
                                        className="flex-1 min-w-[200px] h-10 rounded-lg border border-[#333338] bg-[#0E0E10] px-3 text-sm"
                                    />
                                    <button
                                        type="button"
                                        onClick={handleSubmitInstapayProof}
                                        className="rounded-lg border border-[#3A3A3F] px-4 h-10 text-sm hover:bg-[#1E1E24] transition-colors duration-150"
                                    >
                                        {copy.confirmation.instapaySubmit}
                                    </button>
                                </div>
                                {instapayProofStatus && <p className="text-xs text-[#A3A19B]">{instapayProofStatus}</p>}
                            </div>
                        )}
                    </section>
                )}

                <form onSubmit={handleLockAndProceed} className="grid lg:grid-cols-12 gap-6 items-start" noValidate>
                    <div className="lg:col-span-7 space-y-6">
                        {/* Region selector */}
                        <section className="rounded-2xl border border-[#26262A] bg-[#141417] p-5 space-y-3">
                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    onClick={() => { setRegion('EG'); setCountryCode('EG'); setLockedOrder(null); }}
                                    aria-pressed={region === 'EG'}
                                    className={`flex-1 h-11 rounded-xl border text-sm transition-colors duration-150 ${region === 'EG' ? 'border-[#EDEBE6] bg-[#1E1E24] font-semibold' : 'border-[#2A2A2E] text-[#A3A19B]'}`}
                                >
                                    {copy.region.eg}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => { setRegion('GLOBAL'); setCountryCode('US'); setLockedOrder(null); }}
                                    aria-pressed={region === 'GLOBAL'}
                                    className={`flex-1 h-11 rounded-xl border text-sm transition-colors duration-150 ${region === 'GLOBAL' ? 'border-[#EDEBE6] bg-[#1E1E24] font-semibold' : 'border-[#2A2A2E] text-[#A3A19B]'}`}
                                >
                                    {copy.region.global}
                                </button>
                            </div>

                            {region === 'EG' && (
                                <div className="flex gap-2 pt-1">
                                    <button
                                        type="button"
                                        onClick={() => setEgyptMethod('kashier')}
                                        aria-pressed={egyptMethod === 'kashier'}
                                        className={`flex-1 h-10 rounded-lg border text-xs transition-colors duration-150 ${egyptMethod === 'kashier' ? 'border-[#EDEBE6] bg-[#1E1E24]' : 'border-[#2A2A2E] text-[#A3A19B]'}`}
                                    >
                                        Kashier (بطاقة / محفظة)
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setEgyptMethod('instapay')}
                                        aria-pressed={egyptMethod === 'instapay'}
                                        className={`flex-1 h-10 rounded-lg border text-xs transition-colors duration-150 ${egyptMethod === 'instapay' ? 'border-[#EDEBE6] bg-[#1E1E24]' : 'border-[#2A2A2E] text-[#A3A19B]'}`}
                                    >
                                        InstaPay (تحويل يدوي موثق)
                                    </button>
                                </div>
                            )}

                            {splitPreview?.isSplit && (
                                <p className="rounded-lg border border-[#2A2A2E] bg-[#0E0E10] p-3 text-xs text-[#EDEBE6]">
                                    {splitPreview.explanationAr}
                                </p>
                            )}
                        </section>

                        {/* Element #2: Products with "ماذا تحصل عليه" (3 bullets) + exact invoice line */}
                        <section id="cart-section" className="rounded-2xl border border-[#26262A] bg-[#141417] p-5 space-y-4">
                            <h2 className="font-bold">{copy.steps.select}</h2>
                            <div className="space-y-3">
                                {ALL_SKUS.map((sku) => {
                                    const def = REBUILD_CATALOG[sku];
                                    const entry = cart.find((i) => i.sku === sku);
                                    const priceMinor = currency === 'EGP' ? def.egpMinor : def.usdMinor;
                                    return (
                                        <div key={sku} className="rounded-xl border border-[#26262A] bg-[#0E0E10] p-4 space-y-2">
                                            <div className="flex items-start justify-between gap-3">
                                                <div>
                                                    <h3 className="font-semibold">{def.nameAr}</h3>
                                                    <p className="text-sm text-[#A3A19B] tabular-nums">{formatMinor(priceMinor, currency, 'ar')}</p>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        type="button"
                                                        aria-label={`تقليل كمية ${def.nameAr}`}
                                                        onClick={() => updateQuantity(sku, -1)}
                                                        disabled={!entry}
                                                        className="w-8 h-8 rounded-lg border border-[#2A2A2E] disabled:opacity-30 flex items-center justify-center"
                                                    >
                                                        <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                                                    </button>
                                                    <span className="w-5 text-center text-sm tabular-nums">{entry?.quantity ?? 0}</span>
                                                    <button
                                                        type="button"
                                                        aria-label={`إضافة ${def.nameAr}`}
                                                        onClick={() => updateQuantity(sku, 1)}
                                                        className="w-8 h-8 rounded-lg border border-[#2A2A2E] flex items-center justify-center"
                                                    >
                                                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                                                    </button>
                                                    {entry && (
                                                        <button
                                                            type="button"
                                                            aria-label={`حذف ${def.nameAr}`}
                                                            onClick={() => removeSku(sku)}
                                                            className="w-8 h-8 rounded-lg text-[#A3A19B] hover:text-[#C97A6D] flex items-center justify-center"
                                                        >
                                                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                            <p className="text-xs font-semibold text-[#EDEBE6] pt-1">{copy.whatYouGet}</p>
                                            <ul className="list-disc list-inside text-xs text-[#A3A19B] space-y-0.5">
                                                {def.bulletsAr.map((b) => <li key={b}>{b}</li>)}
                                            </ul>
                                            <p className="text-[11px] text-[#A3A19B] pt-1">{copy.samePageInvoiceLine}</p>
                                        </div>
                                    );
                                })}
                            </div>
                        </section>

                        {/* Guest-first details (Element #3 SLA from governorate) */}
                        <section className="rounded-2xl border border-[#26262A] bg-[#141417] p-5 space-y-4">
                            <div>
                                <h2 className="font-bold">{copy.steps.details}</h2>
                                <p className="text-xs text-[#A3A19B] mt-1">{copy.form.guestNotice}</p>
                            </div>

                            <div className="grid sm:grid-cols-2 gap-3">
                                <div className="space-y-1">
                                    <label htmlFor="field-fullName" className="text-xs text-[#A3A19B]">{copy.form.fullName}</label>
                                    <input
                                        id="field-fullName"
                                        autoComplete="name"
                                        value={fullName}
                                        onChange={(e) => { setFullName(e.target.value); if (step < 2) setStep(2); }}
                                        className="w-full h-11 rounded-xl border border-[#333338] bg-[#0E0E10] px-3 text-sm"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label htmlFor="field-email" className="text-xs text-[#A3A19B]">{copy.form.email}</label>
                                    <input
                                        id="field-email"
                                        type="email"
                                        autoComplete="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="w-full h-11 rounded-xl border border-[#333338] bg-[#0E0E10] px-3 text-sm"
                                    />
                                </div>
                            </div>

                            <div className="space-y-1">
                                <label htmlFor="field-phone" className="text-xs text-[#A3A19B]">{copy.form.phone}</label>
                                <input
                                    id="field-phone"
                                    type="tel"
                                    autoComplete="tel"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    className="w-full h-11 rounded-xl border border-[#333338] bg-[#0E0E10] px-3 text-sm"
                                />
                            </div>

                            {hasPhysical && region === 'EG' && (
                                <div className="space-y-3 pt-2 border-t border-[#26262A]">
                                    <div className="space-y-1">
                                        <label htmlFor="field-governorate" className="text-xs text-[#A3A19B]">{copy.form.governorate}</label>
                                        <select
                                            id="field-governorate"
                                            value={governorate}
                                            onChange={(e) => setGovernorate(e.target.value)}
                                            className="w-full h-11 rounded-xl border border-[#333338] bg-[#0E0E10] px-3 text-sm"
                                        >
                                            {GOVERNORATE_SLA_TABLE.map((g) => (
                                                <option key={g.id} value={g.id}>{g.nameAr}</option>
                                            ))}
                                        </select>
                                    </div>
                                    {deliveryEstimate && (
                                        <p className="text-xs text-[#EDEBE6] rounded-lg border border-[#2A2A2E] bg-[#0E0E10] px-3 py-2">
                                            {deliveryEstimate.labelAr}
                                        </p>
                                    )}
                                    <div className="space-y-1">
                                        <label htmlFor="field-address" className="text-xs text-[#A3A19B]">{copy.form.address}</label>
                                        <input
                                            id="field-address"
                                            autoComplete="street-address"
                                            value={address}
                                            onChange={(e) => setAddress(e.target.value)}
                                            className="w-full h-11 rounded-xl border border-[#333338] bg-[#0E0E10] px-3 text-sm"
                                        />
                                    </div>
                                </div>
                            )}

                            {/* Element #7: Honest split guarantees + logged digital delivery consent */}
                            <div className="border-t border-[#26262A] pt-4 space-y-2 text-xs text-[#A3A19B]">
                                <h3 className="font-semibold text-[#EDEBE6]">{copy.guarantees.title}</h3>
                                <ul className="list-disc list-inside space-y-1">
                                    <li>{copy.guarantees.support}</li>
                                    <li>{copy.guarantees.physical}</li>
                                    <li>{copy.guarantees.digital}</li>
                                    <li>{copy.guarantees.services}</li>
                                </ul>
                                <label htmlFor="field-digital-consent" className="flex items-start gap-2 pt-2 text-[#EDEBE6] cursor-pointer">
                                    <input
                                        id="field-digital-consent"
                                        type="checkbox"
                                        checked={digitalConsent}
                                        onChange={(e) => setDigitalConsent(e.target.checked)}
                                        className="mt-0.5 w-4 h-4"
                                    />
                                    <span>{copy.guarantees.consentLabel}</span>
                                </label>
                            </div>
                        </section>
                    </div>

                    {/* Sticky summary & primary CTA (Elements #5, #6, #10) */}
                    <aside className="lg:col-span-5 lg:sticky lg:top-6 rounded-2xl border border-[#26262A] bg-[#141417] p-5 space-y-4">
                        <h2 className="font-bold">ملخص الفاتورة</h2>
                        <div className="space-y-2 text-sm">
                            {cart.map((entry) => {
                                const def = REBUILD_CATALOG[entry.sku];
                                const unit = currency === 'EGP' ? def.egpMinor : def.usdMinor;
                                return (
                                    <div key={entry.sku} className="flex justify-between gap-2">
                                        <span>{def.nameAr} × {entry.quantity}</span>
                                        <span className="tabular-nums">{formatMinor(unit * entry.quantity, currency, 'ar')}</span>
                                    </div>
                                );
                            })}
                            {previewTotals.shippingMinor > 0 && (
                                <div className="flex justify-between gap-2 text-[#A3A19B]">
                                    <span>شحن داخل مصر (مرة واحدة للفاتورة)</span>
                                    <span className="tabular-nums">{formatMinor(previewTotals.shippingMinor, currency, 'ar')}</span>
                                </div>
                            )}
                            {/* Tax line appears ONLY when non-zero (Element #6) */}
                            {previewTotals.taxMinor > 0 && previewTotals.taxBasis && (
                                <div className="flex justify-between gap-2 text-[#A3A19B]">
                                    <span>{previewTotals.taxBasis === 'inclusive' ? copy.invoice.taxInclusiveLabel : copy.invoice.taxExclusiveLabel}</span>
                                    <span className="tabular-nums">{formatMinor(previewTotals.taxMinor, currency, 'ar')}</span>
                                </div>
                            )}
                        </div>

                        <div className="border-t border-[#26262A] pt-3 flex justify-between items-baseline">
                            <span className="font-semibold">الإجمالي</span>
                            <span className="text-xl font-bold tabular-nums">{formatMinor(previewTotals.totalMinor, currency, 'ar')}</span>
                        </div>

                        {/* Element #10: Gold ONLY on primary CTA */}
                        <button
                            type="submit"
                            disabled={isSubmitting || sessionExpired}
                            className="w-full h-12 rounded-xl bg-[#C4A76A] text-[#0E0E10] font-bold text-sm transition-opacity duration-150 hover:opacity-90 disabled:opacity-40"
                        >
                            {isSubmitting ? 'جارٍ تثبيت الفاتورة...' : copy.form.payCta}
                        </button>

                        {/* Element #5: Trust strip beside pay button (only true/enabled badges) */}
                        <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] text-[#A3A19B]">
                            {trustFlags.ssl256 && <span className="inline-flex items-center gap-1"><Lock className="w-3 h-3" aria-hidden="true" />{copy.trust.ssl}</span>}
                            {trustFlags.noCardStorage && <span className="inline-flex items-center gap-1"><ShieldCheck className="w-3 h-3" aria-hidden="true" />{copy.trust.noCard}</span>}
                            {trustFlags.kashier && <span>{copy.trust.kashier}</span>}
                            {trustFlags.instapay && region === 'EG' && <span>{copy.trust.instapay}</span>}
                        </div>

                        {/* Element #6: Live total explainer */}
                        <p className="text-xs text-[#EDEBE6] rounded-lg border border-[#2A2A2E] bg-[#0E0E10] p-3 leading-relaxed">
                            {liveExplainer}
                        </p>
                        <p className="text-[11px] text-[#A3A19B]">{copy.invoice.includedNote} {copy.invoice.excludedNote}</p>
                    </aside>
                </form>
            </main>

            {/* Element #10: Sticky mobile pay bar */}
            <div className="fixed bottom-0 inset-x-0 md:hidden border-t border-[#26262A] bg-[#111113] p-3 flex items-center justify-between gap-3">
                <div className="text-xs">
                    <span className="block text-[#A3A19B]">الإجمالي</span>
                    <strong className="text-sm tabular-nums">{formatMinor(previewTotals.totalMinor, currency, 'ar')}</strong>
                </div>
                <button
                    type="button"
                    disabled={isSubmitting || sessionExpired}
                    onClick={() => document.querySelector('form')?.requestSubmit()}
                    className="h-11 px-5 rounded-xl bg-[#C4A76A] text-[#0E0E10] font-bold text-sm transition-opacity duration-150 disabled:opacity-40"
                >
                    {copy.steps.pay}
                </button>
            </div>
        </div>
    );
}
