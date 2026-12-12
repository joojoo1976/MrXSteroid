import {
    getAddonPrice,
    getServicePrice,
    getTierPrice,
} from '@/server/payments/pricing';

/**
 * The checkout cart's product catalog.
 *
 * Every charge price is READ from the canonical server catalog
 * (`server/payments/pricing.ts`); nothing here is a literal price. The server
 * re-prices the cart again when the invoice is created, so this file only
 * decides how a product is presented.
 */

export type CartCurrency = 'EGP' | 'USD';
export type CartProductId = 'digital' | 'bundle' | 'coaching';

export interface CartProductDef {
    id: CartProductId;
    /** Canonical tier id sent to the invoice API. */
    tierId: CartProductId;
    nameAr: string;
    nameEn: string;
    taglineAr: string;
    taglineEn: string;
    /** Physical copy that needs a shipping address. */
    physical: boolean;
    /** What the customer receives, shown in the cart row. */
    includesAr: string[];
    includesEn: string[];
    popular?: boolean;
}

export const CART_PRODUCTS: CartProductDef[] = [
    {
        id: 'digital',
        tierId: 'digital',
        nameAr: 'البروتوكول الرقمي',
        nameEn: 'Digital Protocol',
        taglineAr: 'الكتاب الرقمي (PDF / EPUB) — تسليم فوري',
        taglineEn: 'Digital book (PDF / EPUB) — instant delivery',
        physical: false,
        includesAr: ['النسخة الرقمية الكاملة', 'تسليم فوري على بريدك', 'قوالب الدورة الأساسية'],
        includesEn: ['Full digital edition', 'Instant email delivery', 'Basic cycle templates'],
    },
    {
        id: 'bundle',
        tierId: 'bundle',
        nameAr: 'الباقة التكتيكية',
        nameEn: 'Tactical Bundle',
        taglineAr: 'نسخة ورقية غلاف لامع + النسخة الرقمية',
        taglineEn: 'Glossy paperback + digital edition',
        physical: true,
        includesAr: ['نسخة ورقية غلاف لامع', 'النسخة الرقمية مجانًا', 'دليل التمارين المنزلية'],
        includesEn: ['Glossy paperback copy', 'Free digital edition', 'Home workout guide'],
        popular: true,
    },
    {
        id: 'coaching',
        tierId: 'coaching',
        nameAr: 'المحترف الذكي',
        nameEn: 'Smart Professional',
        taglineAr: 'نسخة ورقية فاخرة مقواة + مزايا VIP',
        taglineEn: 'Hardcover premium edition + VIP extras',
        physical: true,
        includesAr: ['غلاف مقوى فاخر', 'وصول مجتمع VIP', 'بروتوكول الخروج الآمن', 'النسخة الرقمية مجانًا'],
        includesEn: ['Hardcover premium edition', 'VIP community access', 'Safe exit protocol', 'Free digital edition'],
    },
];

export const COACHING_ADDON = {
    tierId: 'coaching_plus' as const,
    nameAr: 'إضافة تدريب شخصي أونلاين',
    nameEn: 'Add 1-on-1 Online Coaching',
    descriptionAr: 'تدريب أونلاين لدورة هرمونية واحدة: تحليل النتائج وخطة مخصصة ومتابعة فردية.',
    descriptionEn: 'Online coaching for one hormonal cycle: full analysis, a custom plan and 1-on-1 follow-up.',
} as const;

export const CONSULTATION_SERVICE = {
    tierId: 'consultation' as const,
    nameAr: 'جلسة استشارة وتقييم مخصص — قبل الموافقة على الإشراف',
    nameEn: 'Custom Consultation & Assessment Session — Prior to Our Cycle Approval',
    descriptionAr:
        'جلسة استشارة وتقييم مخصص مع Mr. X-Steroid قبل موافقتنا على الإشراف على دورة المنشطات.',
    descriptionEn:
        'A private consultation and assessment with Mr. X-Steroid before we approve supervising your anabolic cycle.',
} as const;

export const DIGITAL_TIER_IDS: readonly string[] = ['digital', 'digital_plus', 'pdf'];

/** Unit price in the checkout currency, from the canonical catalog. */
export function cartUnitPrice(tierId: string, currency: CartCurrency): number {
    if (tierId === COACHING_ADDON.tierId) return getAddonPrice(COACHING_ADDON.tierId, currency);
    if (tierId === CONSULTATION_SERVICE.tierId) return getServicePrice(CONSULTATION_SERVICE.tierId, currency);
    return getTierPrice(tierId, currency);
}

export function findCartProduct(tierId: string): CartProductDef | undefined {
    return CART_PRODUCTS.find((product) => product.tierId === tierId);
}

export function productLabel(tierId: string, isAr: boolean): string {
    const product = findCartProduct(tierId);
    if (product) return isAr ? product.nameAr : product.nameEn;
    if (tierId === COACHING_ADDON.tierId) return isAr ? COACHING_ADDON.nameAr : COACHING_ADDON.nameEn;
    if (tierId === CONSULTATION_SERVICE.tierId) {
        return isAr ? CONSULTATION_SERVICE.nameAr : CONSULTATION_SERVICE.nameEn;
    }
    return tierId;
}
