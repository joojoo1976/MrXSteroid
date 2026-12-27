'use client';

import type { Dispatch, SetStateAction } from 'react';
import { paymentService, type ClientPaymentLeg } from '../../../shared/lib/payment.service';
import type { ShippingProvider } from '../../../shared/lib/logic';
import type { PricingTier } from '@/shared/types/types';
import type { CheckoutFormData, PaymobMethod } from './useCheckout';
import type { CartLinePayload } from '../cart/useCart';

type SelectedCheckoutTier = PricingTier & {
 requiresShipping?: boolean;
 requiresBodyStats?: boolean;
 selectedLanguage?: 'en' | 'ar';
 selectedLocation?: 'EG' | 'GLOBAL';
};

interface UseCheckoutSubmitOptions {
 currentSelectionSignature: string;
 submissionCount: number;
 setSubmissionCount: Dispatch<SetStateAction<number>>;
 isAr: boolean;
 paymobMethod: PaymobMethod;
 instapayFile: File | null | undefined;
 selectedTier: SelectedCheckoutTier;
 quantity: number | undefined;
 isPhysical: boolean;
 instapayRef: string | undefined;
 promoCode: string | undefined;
 userId: string | undefined;
 selectionSignatureRef: { current: string };
 setPaymentError: (error: string | null) => void;
 setRedirectUrl: (value: string | null) => void;
 setIsProcessing: (value: boolean) => void;
 setIsRedirecting: (value: boolean) => void;
 setStripeClientSecret: (value: string | null) => void;
 setStripeInvoiceId: (value: string | null) => void;
 setIsStripeReady: (value: boolean) => void;
 setMultiLegSession: Dispatch<SetStateAction<{
 invoiceId: string;
 resumeToken?: string;
 legs: ClientPaymentLeg[];
 } | null>>;
 onInstaPaySuccess?: (orderRef: string) => void;
 isEg: boolean;
 finalTotal: number;
 selectedShipping: ShippingProvider | undefined;
 discountAmount: number;
 lines: CartLinePayload[] | undefined;
 bookLanguage: 'ar' | 'en' | undefined;
}

/**
 * Extract the checkout submission flow from useCheckout so the hook stays
 * under the Phase 10 decomposition budget while preserving the exact
 * InstaPay, Stripe, multi-leg, and legacy gateway behavior.
 */
export function useCheckoutSubmit(options: UseCheckoutSubmitOptions) {
 const {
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
 lines,
 bookLanguage,
 } = options;

 const onSubmit = async (data: CheckoutFormData) => {
 const activeSelectionSignature = currentSelectionSignature;
 if (submissionCount >= 5) {
 setPaymentError(isAr ? "لقد تجاوزت عدد محاولات الدفع المسموح بها. يرجى المحاولة لاحقاً." : "Too many payment attempts. Please try again later.");
 return;
 }

 setIsProcessing(true);
 setPaymentError(null);
 setSubmissionCount(prev => prev + 1);
 setRedirectUrl(null);

 const idempotencyKey = (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function')
 ? crypto.randomUUID()
 : `mrx-${Date.now()}-${Math.random().toString(36).slice(2)}`;

 try {
 // ── INSTAPAY: canonical manual-review flow ───────────────────────
 // The customer uploads their transfer receipt; the server creates the
 // Order + PaymentReceipt and queues it for admin verification.
 // NOTE: this deliberately bypasses the legacy create-invoice path.
 if (paymobMethod === 'instapay') {
 if (!instapayFile) {
 setPaymentError(isAr ? 'يرجى رفع صورة أو ملف PDF لإيصال التحويل أولاً (مطلوب للتأكيد).' : 'Please upload your transfer receipt (image or PDF) first — required for confirmation.');
 setIsProcessing(false);
 return;
 }
 if (!data.phoneNumber || data.phoneNumber.trim().length < 8) {
 setPaymentError(isAr ? 'رقم الهاتف مطلوب لتأكيد طلب إنستاباي.' : 'A valid phone number is required for InstaPay orders.');
 setIsProcessing(false);
 return;
 }

 const result = await paymentService.submitInstaPay({
 receipt: instapayFile,
 idempotencyKey,
 data: {
 tierId: selectedTier.id,
 quantity: quantity ?? 1,
 customerName: data.fullName,
 email: data.email,
 phoneNumber: data.phoneNumber.trim(),
 transactionRef: instapayRef?.trim() || undefined,
 shippingAddress: isPhysical
 ? {
 address: data.address,
 city: data.city,
 zipCode: data.zipCode,
 country: 'EG',
 }
 : undefined,
 lines,
 bookLanguage,
 promoCode: promoCode?.trim() || undefined,
 userId: data.userId || userId || undefined,
 locale: isAr ? 'ar' : 'en',
 },
 });

 if (activeSelectionSignature !== selectionSignatureRef.current) {
 setIsProcessing(false);
 return;
 }

 if (result.success && result.orderRef) {
 console.log('🚀 InstaPay order recorded:', result.orderRef);
 setIsRedirecting(true);
 onInstaPaySuccess?.(result.orderRef);
 return;
 }
 throw new Error(result.error || (isAr ? 'فشل تسجيل طلب إنستاباي' : 'InstaPay submission failed'));
 }

 // ── COMBINED CART: ONE invoice for the whole cart ─────────────────
 // The website builds the invoice; the gateway only collects its total.
 // Server re-prices every line, so no amount is sent from the browser.
 if (lines && lines.length > 0) {
 const result = await paymentService.createCombinedCheckout({
 email: data.email,
 fullName: data.fullName,
 country: isEg ? 'EG' : (data.country || 'US'),
 userId: data.userId || userId || undefined,
 locale: isAr ? 'ar' : 'en',
 phoneNumber: data.phoneNumber || undefined,
 shippingProviderId: selectedShipping?.id,
 promoCode: promoCode?.trim() || undefined,
 shippingAddress: {
 address: data.address,
 city: data.city,
 zipCode: data.zipCode,
 phone: data.phoneNumber || undefined,
 },
 lines,
 idempotencyKey,
 metadata: {
 tierName: selectedTier.name as string,
 isPhysical,
 lang: bookLanguage || selectedTier.selectedLanguage,
 shippingProvider: selectedShipping?.name,
 shippingProviderId: selectedShipping?.id,
 promoCode,
 address: data.address,
 city: data.city,
 zipCode: data.zipCode,
 paymobMethod,
 cartLines: lines,
 },
 });

 if (activeSelectionSignature !== selectionSignatureRef.current) {
 setIsProcessing(false);
 return;
 }

 if (result.success && result.isMultiLeg && result.paymentLegs && result.paymentLegs.length > 1) {
 if (typeof window !== 'undefined') {
 window.localStorage.setItem('mrx_active_multileg_invoice', JSON.stringify({
 invoiceId: result.invoiceId || '',
 resumeToken: result.resumeToken,
 }));
 window.localStorage.setItem(`mrx_multileg_${result.invoiceId}`, JSON.stringify(result.paymentLegs));
 }
 setMultiLegSession({
 invoiceId: result.invoiceId || '',
 resumeToken: result.resumeToken,
 legs: result.paymentLegs,
 });
 setIsProcessing(false);
 setIsRedirecting(false);
 return;
 }

 if (result.success && (result.redirectUrl || result.sessionUrl)) {
 setIsRedirecting(true);
 const target = result.redirectUrl || result.sessionUrl;
 setTimeout(() => window.location.assign(target!), 100);
 return;
 }

 throw new Error(result.error || (isAr ? 'فشل إنشاء الفاتورة المجمعة' : 'Combined invoice creation failed'));
 }

 const integrationIdsMap: Record<PaymobMethod, number> = {
 card: 5573815,
 wallet: 5792309,
 kiosk: 5792311,
 paypal: 5792310,
 stripe: 0,
 instapay: 0,
 kashier: 0,
 };

 const isStripeFlow = paymobMethod === 'stripe';
 const activeIntegrationId = (isStripeFlow || paymobMethod === 'kashier') ? undefined : (integrationIdsMap[paymobMethod] || (isEg ? 5573815 : 5792310));

 console.log('🚀 Initiating Payment Gateway Invoice...', {
 tierId: selectedTier.id,
 regionOption: isEg ? 'EG' : 'GLOBAL',
 paymobMethod,
 integrationId: activeIntegrationId,
 country: isEg ? 'EG' : data.country,
 email: data.email,
 amount: finalTotal,
 });

 const result = await paymentService.createInvoice({
 userId: data.userId || userId || '',
 tierId: selectedTier.id as string,
 amount: finalTotal,
 currency: isStripeFlow ? 'USD' : (isEg ? 'EGP' : 'USD'),
 country: isStripeFlow ? (data.country || 'US') : (isEg ? 'EG' : (data.country || 'US')),
 email: data.email,
 fullName: data.fullName,
 locale: isAr ? 'ar' : 'en',
 paymentMethod: paymobMethod,
 integrationId: activeIntegrationId,
 phoneNumber: data.phoneNumber || '',
 quantity: quantity ?? 1,
 shippingCost: selectedShipping?.price || 0,
 discount: discountAmount,
 idempotencyKey,
 metadata: {
 tierName: selectedTier.name as string,
 isPhysical,
 lang: selectedTier.selectedLanguage,
 shippingCost: selectedShipping?.price || 0,
 shippingProvider: selectedShipping?.name,
 shippingProviderId: selectedShipping?.id,
 discount: discountAmount,
 promoCode,
 address: data.address,
 city: data.city,
 zipCode: data.zipCode,
 paymobMethod,
 integrationId: activeIntegrationId,
 },
 });

 if (activeSelectionSignature !== selectionSignatureRef.current) {
 setIsProcessing(false);
 return;
 }

 // Stripe embedded flow: keep client secret for PaymentElement, no redirect
 if (isStripeFlow && result.success && result.clientSecret) {
 setStripeClientSecret(result.clientSecret);
 setStripeInvoiceId(result.invoiceId || null);
 setIsStripeReady(false);
 setIsProcessing(false);
 return;
 }

 // Multi-leg checkout flow: coordinator handles sequential gateway sessions
 if (result.success && result.isMultiLeg && result.paymentLegs && result.paymentLegs.length > 1) {
 if (typeof window !== 'undefined') {
 const sessionPayload = {
 invoiceId: result.invoiceId || '',
 resumeToken: result.resumeToken,
 };
 window.localStorage.setItem('mrx_active_multileg_invoice', JSON.stringify(sessionPayload));
 window.localStorage.setItem(`mrx_multileg_${result.invoiceId}`, JSON.stringify(result.paymentLegs));
 }
 setMultiLegSession({
 invoiceId: result.invoiceId || '',
 resumeToken: result.resumeToken,
 legs: result.paymentLegs,
 });
 setIsProcessing(false);
 setIsRedirecting(false);
 return;
 }

 if (result.success && (result.redirectUrl || result.sessionUrl)) {
 const targetUrl = result.redirectUrl || result.sessionUrl;
 console.log('🚀 Redirecting to Payment Gateway URL:', targetUrl);
 setIsRedirecting(true);
 setTimeout(() => {
 window.location.assign(targetUrl!);
 }, 100);
 } else {
 throw new Error(result.error || (isAr ? 'فشل إنشاء عملية الدفع' : 'Payment initiation failed'));
 }

 } catch (error) {
 if (activeSelectionSignature !== selectionSignatureRef.current) {
 setIsProcessing(false);
 return;
 }
 console.error('❌ Payment error:', error);
 const raw = (error as Error)?.message || '';
 // A raw server/config string must never reach the shopper. The server already
 // returns a friendly message + reference; this is the last line of defence for
 // network errors and older endpoints.
 const unsafe = /internal server error|missing .*key|supabase_service_role|econn|failed to fetch|networkerror/i.test(raw);
 if (unsafe) {
 const reference = `MRX-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
 setPaymentError(
 isAr
 ? `تعذّر إتمام الدفع الآن. جرّب مرة أخرى أو اختر وسيلة دفع أخرى. المرجع: ${reference}`
 : `We could not complete the payment. Try again or choose another method. Reference: ${reference}`
 );
 } else {
 setPaymentError(isAr ? (raw || "حدث خطأ أثناء بدء الدفع.") : (raw || "Error initiating payment."));
 }
 setIsProcessing(false);
 setIsRedirecting(false);
 }
 };

 return onSubmit;
}
