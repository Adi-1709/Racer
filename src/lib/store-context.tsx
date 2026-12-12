"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export interface CartItem {
  id: string;
  slug: string;
  name: string;
  category: string;
  price: number;
  size: string;
  edition: string;
  quantity: number;
  accentCode: string;
}

interface StoreContextValue {
  items: CartItem[];
  totalCount: number;
  subtotal: number;
  promoCode: string;
  discountRate: number;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (item: Omit<CartItem, "id" | "quantity">, qty?: number) => void;
  updateQty: (id: string, delta: number) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
  applyPromo: (code: string) => boolean;
}

const StoreContext = createContext<StoreContextValue | null>(null);
const STORAGE_KEY = "grido1-bag-v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [promoCode, setPromoCode] = useState("");
  const [discountRate, setDiscountRate] = useState(0);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { items?: CartItem[]; promoCode?: string };
        if (Array.isArray(parsed.items)) setItems(parsed.items);
        if (parsed.promoCode === "KIMI12") {
          setPromoCode("KIMI12");
          setDiscountRate(0.12);
        }
      }
    } catch {
      // ignore corrupted storage
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ items, promoCode }));
    } catch {
      // ignore storage quota
    }
  }, [items, promoCode, hydrated]);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const addItem = useCallback((item: Omit<CartItem, "id" | "quantity">, qty = 1) => {
    const id = `${item.slug}::${item.size}::${item.edition}`;
    setItems((prev) => {
      const existing = prev.find((p) => p.id === id);
      if (existing) {
        return prev.map((p) => (p.id === id ? { ...p, quantity: p.quantity + qty } : p));
      }
      return [...prev, { ...item, id, quantity: qty }];
    });
    setIsDrawerOpen(true);
  }, []);

  const updateQty = useCallback((id: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((p) => (p.id === id ? { ...p, quantity: p.quantity + delta } : p))
        .filter((p) => p.quantity > 0),
    );
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const applyPromo = useCallback((code: string) => {
    const clean = code.trim().toUpperCase();
    if (clean === "KIMI12" || clean === "GRIDO1") {
      setPromoCode(clean);
      setDiscountRate(clean === "KIMI12" ? 0.12 : 0.1);
      return true;
    }
    setPromoCode("");
    setDiscountRate(0);
    return false;
  }, []);

  const totalCount = useMemo(
    () => items.reduce((acc, it) => acc + it.quantity, 0),
    [items],
  );
  const subtotal = useMemo(
    () => items.reduce((acc, it) => acc + it.price * it.quantity, 0),
    [items],
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      items,
      totalCount,
      subtotal,
      promoCode,
      discountRate,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      addItem,
      updateQty,
      removeItem,
      clearCart,
      applyPromo,
    }),
    [
      items,
      totalCount,
      subtotal,
      promoCode,
      discountRate,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      addItem,
      updateQty,
      removeItem,
      clearCart,
      applyPromo,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside CartProvider");
  return ctx;
}
