import type { ContentStrings, Language, PricingTier, ProductVariant } from '@/shared/types/types';
import type { useCheckout } from './hooks/useCheckout';
import type { CartLinePayload } from './cart/useCart';

/** Full return surface of the checkout controller hook. */
export type CheckoutController = ReturnType<typeof useCheckout>;

/** State and validation for the optional InstaPay transfer receipt. */
export interface InstapayReceiptState {
    ref: string;
    setRef: (value: string) => void;
    file: File | null;
    error: string;
    handleFileChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

export interface NewPricingTier extends PricingTier {
    id: ProductVariant;
    requiresShipping: boolean;
    requiresBodyStats: boolean;
    selectedLanguage: 'en' | 'ar';
}

export interface CheckoutFormProps {
    content: ContentStrings;
    lang: Language;
    selectedTier: NewPricingTier;
    onSuccess: () => void;
    productVariant: ProductVariant;
    quantity: number;
    isEg: boolean;
    onLocationChange: (isEgypt: boolean) => void;
    onShippingChange?: (cost: number) => void;
    onDiscountChange?: (discountAmount: number) => void;
    totalAmount: number;
    /**
     * Multi-line cart priced by the server. When present the checkout creates
     * ONE combined invoice for the whole cart instead of a single-tier invoice.
     */
    lines?: CartLinePayload[];
    /** Changes whenever the cart changes; used to invalidate pending sessions. */
    cartSignature?: string;
    /** Any cart line requires a shipping address, regardless of the primary tier. */
    hasPhysicalItems?: boolean;
    bookLanguage?: 'ar' | 'en';
    openLegal?: (key: 'privacy' | 'terms' | 'refund' | 'disclaimer') => void;
}
