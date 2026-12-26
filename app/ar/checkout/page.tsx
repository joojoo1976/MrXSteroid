import CheckoutRebuildClient from '../../../features/checkout/rebuild/CheckoutRebuildClient';
import { KASHIER_SESSION_TTL_SECONDS } from '../../../server/payments/checkoutRebuildService';
import type { TaxBasis } from '../../../server/payments/minorUnits';

export const dynamic = 'force-dynamic';

export default function ArabicCheckoutPage() {
    const enabled = (process.env.CHECKOUT_REBUILD_V14_ENABLED || 'true').toLowerCase() !== 'false';
    const rawBasis = (process.env.MERCHANT_TAX_BASIS || '').trim().toLowerCase();
    const merchantTaxBasis: TaxBasis | null =
        rawBasis === 'inclusive' || rawBasis === 'exclusive' ? rawBasis : null;
    const rawReg = (process.env.MERCHANT_TAX_REGISTERED || '').trim().toLowerCase();
    const merchantTaxConfigured =
        (rawReg === 'true' || rawReg === 'false') &&
        merchantTaxBasis !== null &&
        Boolean((process.env.MERCHANT_LEGAL_NAME || '').trim()) &&
        Boolean((process.env.MERCHANT_LEGAL_ADDRESS || '').trim()) &&
        (rawReg !== 'true' || Boolean((process.env.MERCHANT_TAX_REG_NUMBER || '').trim()));

    const ttlEnv = Number(process.env.CHECKOUT_REBUILD_SESSION_TTL_SECONDS);
    const sessionTtlSeconds =
        Number.isSafeInteger(ttlEnv) && ttlEnv >= 60 ? ttlEnv : KASHIER_SESSION_TTL_SECONDS;

    const trustFlags = {
        ssl256: (process.env.CHECKOUT_TRUST_SSL_CLAIMED || 'true').toLowerCase() !== 'false',
        noCardStorage: (process.env.CHECKOUT_TRUST_NO_CARD_STORAGE || 'true').toLowerCase() !== 'false',
        kashier: (process.env.CHECKOUT_TRUST_KASHIER_LIVE || 'true').toLowerCase() !== 'false',
        instapay: (process.env.CHECKOUT_TRUST_INSTAPAY_LIVE || 'true').toLowerCase() !== 'false',
    };

    if (!enabled) {
        return (
            <main dir="rtl" className="min-h-screen bg-[#0E0E10] text-[#EDEBE6] flex items-center justify-center p-6">
                <div className="max-w-md rounded-2xl border border-[#26262A] bg-[#141417] p-6 text-center space-y-3">
                    <h1 className="text-lg font-bold">صفحة الدفع الجديدة قيد الصيانة</h1>
                    <p className="text-sm text-[#A3A19B]">يمكنك متابعة طلبك عبر صفحة الدفع الرئيسية.</p>
                    <a href="/checkout" className="inline-block rounded-lg border border-[#3A3A3F] px-4 py-2 text-sm">
                        الانتقال لصفحة الدفع
                    </a>
                </div>
            </main>
        );
    }

    return (
        <CheckoutRebuildClient
            sessionTtlSeconds={sessionTtlSeconds}
            trustFlags={trustFlags}
            merchantTaxConfigured={merchantTaxConfigured}
            merchantTaxBasis={merchantTaxBasis}
        />
    );
}
