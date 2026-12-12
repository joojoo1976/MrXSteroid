'use client';

import { useCallback, useMemo, useState } from 'react';
import {
    CART_PRODUCTS,
    COACHING_ADDON,
    CONSULTATION_SERVICE,
    DIGITAL_TIER_IDS,
    cartUnitPrice,
    type CartCurrency,
    type CartProductId,
} from './catalog';

export interface CartItem {
    tierId: CartProductId;
    quantity: number;
}

/** The exact line shape the invoice endpoint prices and stores. */
export interface CartLinePayload {
    kind: 'product' | 'addon' | 'consultation';
    tierId: 'digital' | 'bundle' | 'coaching' | 'coaching_plus' | 'consultation';
    quantity?: number;
    language?: 'ar' | 'en';
}

export interface CartTotals {
    /** Products + add-on + consultation, before shipping and discounts. */
    itemsTotal: number;
    subtotal: number;
    addonPrice: number;
    consultationPrice: number;
    /** Amount of the product lines only (used for the "before shipping" row). */
    productsSubtotal: number;
    hasPhysical: boolean;
    itemCount: number;
}

const MAX_QUANTITY = 10;

export function useCart(currency: CartCurrency = 'EGP', initialItems?: CartItem[]) {
    const [items, setItems] = useState<CartItem[]>(() =>
        initialItems && initialItems.length > 0
            ? initialItems
            : [{ tierId: 'digital', quantity: 1 }]
    );
    const [coachingAddon, setCoachingAddon] = useState(false);
    const [consultation, setConsultation] = useState(false);

    const addItem = useCallback((tierId: CartProductId) => {
        setItems((current) => {
            const existing = current.find((item) => item.tierId === tierId);
            if (existing) {
                return current.map((item) =>
                    item.tierId === tierId
                        ? { ...item, quantity: Math.min(MAX_QUANTITY, item.quantity + 1) }
                        : item
                );
            }
            return [...current, { tierId, quantity: 1 }];
        });
    }, []);

    const removeItem = useCallback((tierId: CartProductId) => {
        setItems((current) => current.filter((item) => item.tierId !== tierId));
    }, []);

    const setQuantity = useCallback((tierId: CartProductId, quantity: number) => {
        const next = Math.max(1, Math.min(MAX_QUANTITY, Math.floor(quantity) || 1));
        setItems((current) =>
            current.map((item) => (item.tierId === tierId ? { ...item, quantity: next } : item))
        );
    }, []);

    const reset = useCallback(
        (next: CartItem[] = [{ tierId: 'digital', quantity: 1 }]) => {
            setItems(next);
            setCoachingAddon(false);
            setConsultation(false);
        },
        []
    );

    const toggleCoaching = useCallback(() => setCoachingAddon((value) => !value), []);
    const toggleConsultation = useCallback(() => setConsultation((value) => !value), []);

    const totals = useMemo<CartTotals>(() => {
        const productsSubtotal = items.reduce(
            (sum, item) => sum + cartUnitPrice(item.tierId, currency) * item.quantity,
            0
        );
        const addonPrice = coachingAddon ? cartUnitPrice(COACHING_ADDON.tierId, currency) : 0;
        const consultationPrice = consultation
            ? cartUnitPrice(CONSULTATION_SERVICE.tierId, currency)
            : 0;
        const hasPhysical = items.some((item) => !DIGITAL_TIER_IDS.includes(item.tierId));

        return {
            productsSubtotal,
            addonPrice,
            consultationPrice,
            itemsTotal: productsSubtotal + addonPrice + consultationPrice,
            subtotal: productsSubtotal + addonPrice + consultationPrice,
            hasPhysical,
            itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
        };
    }, [items, coachingAddon, consultation, currency]);

    const lines = useMemo<CartLinePayload[]>(() => {
        const payload: CartLinePayload[] = items.map((item) => ({
            kind: 'product' as const,
            tierId: item.tierId,
            quantity: item.quantity,
        }));
        if (coachingAddon) {
            payload.push({ kind: 'addon', tierId: COACHING_ADDON.tierId, quantity: 1 });
        }
        if (consultation) {
            payload.push({ kind: 'consultation', tierId: CONSULTATION_SERVICE.tierId, quantity: 1 });
        }
        return payload;
    }, [items, coachingAddon, consultation]);

    /** Changes whenever anything that affects the payable cart changes. */
    const signature = useMemo(
        () => JSON.stringify({ items, coachingAddon, consultation }),
        [items, coachingAddon, consultation]
    );

    return {
        items,
        addItem,
        removeItem,
        setQuantity,
        reset,
        coachingAddon,
        toggleCoaching,
        consultation,
        toggleConsultation,
        totals,
        lines,
        signature,
        maxQuantity: MAX_QUANTITY,
        products: CART_PRODUCTS,
        isEmpty: items.length === 0,
    };
}

export type CartController = ReturnType<typeof useCart>;

/** Currency-aware price map for a given region (display only; server re-prices). */
export function cartPriceMap(currency: CartCurrency): Record<string, number> {
    const map: Record<string, number> = {};
    for (const product of CART_PRODUCTS) map[product.tierId] = cartUnitPrice(product.tierId, currency);
    map[COACHING_ADDON.tierId] = cartUnitPrice(COACHING_ADDON.tierId, currency);
    map[CONSULTATION_SERVICE.tierId] = cartUnitPrice(CONSULTATION_SERVICE.tierId, currency);
    return map;
}
