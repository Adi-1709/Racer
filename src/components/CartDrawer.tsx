"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { setSmoothScrollLocked } from "@/lib/motion";
import { useStore } from "@/lib/store-context";

export function CartDrawer() {
  const {
    items,
    totalCount,
    subtotal,
    promoCode,
    discountRate,
    isDrawerOpen,
    closeDrawer,
    updateQty,
    removeItem,
    clearCart,
    applyPromo,
  } = useStore();
  const [promoInput, setPromoInput] = useState("");
  const [promoMessage, setPromoMessage] = useState<string | null>(null);
  const [orderPlaced, setOrderPlaced] = useState(false);

  useEffect(() => {
    setSmoothScrollLocked(isDrawerOpen);
    return () => setSmoothScrollLocked(false);
  }, [isDrawerOpen]);

  if (!isDrawerOpen) return null;

  const discount = subtotal * discountRate;
  const finalTotal = Math.max(0, subtotal - discount);

  const handlePromo = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = applyPromo(promoInput);
    setPromoMessage(ok ? `APPLIED CODE: ${promoInput.trim().toUpperCase()}` : "INVALID CODE — TRY KIMI12");
  };

  const handleCheckout = () => {
    setOrderPlaced(true);
    setTimeout(() => {
      clearCart();
    }, 200);
  };

  return (
    <div
      className="g1-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="GRIDO1 Store Bag"
      onClick={closeDrawer}
    >
      <div className="g1-drawer" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid var(--border-on-dark)",
            paddingBottom: "1rem",
          }}
        >
          <div>
            <span className="g1-eyebrow">GRIDO1 STORE DISPATCH</span>
            <h2 className="g1-h2" style={{ marginTop: "0.25rem", fontSize: "2rem" }}>
              KIT BAG ({totalCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            style={{
              width: "2.5rem",
              height: "2.5rem",
              border: "1px solid var(--border-on-dark)",
              display: "grid",
              placeItems: "center",
              fontSize: "1.1rem",
            }}
            aria-label="Close store bag"
          >
            ✕
          </button>
        </div>

        <div style={{ flex: 1, marginTop: "1.25rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
          {orderPlaced ? (
            <div
              style={{
                border: "1px solid var(--accent)",
                padding: "1.5rem",
                background: "var(--surface-dark)",
              }}
            >
              <span className="g1-eyebrow">ORDER QUEUED // PADDOCK FULFILLMENT</span>
              <p style={{ marginTop: "0.75rem", fontSize: "0.95rem", lineHeight: 1.35 }}>
                Your GRIDO1 Racing Systems kit reservation is confirmed for Bologna dispatch.
              </p>
              <button
                type="button"
                className="g1-btn"
                style={{ marginTop: "1.25rem", width: "100%" }}
                onClick={() => {
                  setOrderPlaced(false);
                  closeDrawer();
                }}
              >
                RETURN TO SITE
              </button>
            </div>
          ) : items.length === 0 ? (
            <div style={{ padding: "2rem 0", color: "var(--foreground-on-dark-muted)" }}>
              <p style={{ fontSize: "0.9rem", lineHeight: 1.4 }}>
                Your GRIDO1 pitlane kit bag is empty.
              </p>
              <Link
                href="/store"
                onClick={closeDrawer}
                className="g1-btn"
                style={{ marginTop: "1.25rem", width: "100%" }}
              >
                BROWSE 012 STORE →
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                style={{
                  border: "1px solid var(--border-on-dark)",
                  padding: "1rem",
                  background: "var(--surface-dark)",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.65rem",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", gap: "0.75rem" }}>
                  <div>
                    <div style={{ fontSize: "0.7rem", color: "var(--accent)", fontWeight: 700 }}>
                      {item.accentCode}
                    </div>
                    <div
                      style={{
                        fontFamily: "var(--font-display)",
                        fontWeight: 700,
                        fontSize: "1.15rem",
                        marginTop: "0.2rem",
                      }}
                    >
                      {item.name}
                    </div>
                    <div style={{ fontSize: "0.75rem", color: "var(--foreground-on-dark-muted)", marginTop: "0.2rem" }}>
                      {item.size} · {item.edition}
                    </div>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: "1rem", whiteSpace: "nowrap" }}>
                    €{(item.price * item.quantity).toFixed(0)}
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ display: "inline-flex", alignItems: "center", border: "1px solid var(--border-on-dark)" }}>
                    <button
                      type="button"
                      onClick={() => updateQty(item.id, -1)}
                      style={{ padding: "0.3rem 0.65rem" }}
                      aria-label={`Decrease quantity for ${item.name}`}
                    >
                      −
                    </button>
                    <span style={{ padding: "0.3rem 0.65rem", fontSize: "0.8rem" }}>{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQty(item.id, 1)}
                      style={{ padding: "0.3rem 0.65rem" }}
                      aria-label={`Increase quantity for ${item.name}`}
                    >
                      +
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    style={{ fontSize: "0.75rem", color: "var(--foreground-on-dark-faint)" }}
                  >
                    REMOVE
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && !orderPlaced && (
          <div style={{ borderTop: "1px solid var(--border-on-dark)", paddingTop: "1rem", marginTop: "1rem" }}>
            <form onSubmit={handlePromo} style={{ display: "flex", gap: "0.5rem" }}>
              <input
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                placeholder="PROMO (KIMI12)"
                aria-label="Promo code"
                style={{
                  flex: 1,
                  background: "var(--surface-dark)",
                  border: "1px solid var(--border-on-dark)",
                  color: "var(--foreground-on-dark)",
                  padding: "0.6rem 0.75rem",
                  fontSize: "0.8rem",
                  textTransform: "uppercase",
                }}
              />
              <button type="submit" className="g1-chip" style={{ padding: "0.6rem 0.9rem" }}>
                APPLY
              </button>
            </form>
            {promoMessage && (
              <div style={{ fontSize: "0.72rem", color: "var(--accent)", marginTop: "0.45rem" }}>
                {promoMessage}
              </div>
            )}

            <div style={{ marginTop: "1rem", display: "flex", flexDirection: "column", gap: "0.4rem", fontSize: "0.85rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", color: "var(--foreground-on-dark-muted)" }}>
                <span>SUBTOTAL</span>
                <span>€{subtotal.toFixed(0)}</span>
              </div>
              {discountRate > 0 && (
                <div style={{ display: "flex", justifyContent: "space-between", color: "var(--accent)" }}>
                  <span>DISCOUNT ({promoCode})</span>
                  <span>−€{discount.toFixed(0)}</span>
                </div>
              )}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontFamily: "var(--font-display)",
                  fontSize: "1.4rem",
                  fontWeight: 700,
                  marginTop: "0.25rem",
                }}
              >
                <span>TOTAL</span>
                <span>€{finalTotal.toFixed(0)}</span>
              </div>
            </div>

            <button
              type="button"
              className="g1-btn"
              style={{ width: "100%", marginTop: "1rem" }}
              onClick={handleCheckout}
            >
              RESERVE DISPATCH →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
