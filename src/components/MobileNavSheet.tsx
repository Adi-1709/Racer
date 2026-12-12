"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { assetUrl, reportAssetFailure } from "@/lib/assets";
import { createSpring, isReducedMotion, setSmoothScrollLocked, SPRING_CONFIGS } from "@/lib/motion";

const NAV_LINKS = [
  { href: "/driver", label: "Driver" },
  { href: "/season", label: "SEASON" },
  { href: "/journal", label: "journal" },
  { href: "/next-race", label: "next race" },
  { href: "/store", label: "store" },
  { href: "/garage", label: "Garage" },
];

export function MobileNavSheet({
  open,
  onClose,
  activePath = "/",
}: {
  open: boolean;
  onClose: () => void;
  activePath?: string;
}) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const itemsRef = useRef<(HTMLAnchorElement | null)[]>([]);
  const mountedRef = useRef(false);

  useEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet) return;
    const itemEls = itemsRef.current.filter((el): el is HTMLAnchorElement => Boolean(el));
    const immediate = isReducedMotion();

    if (!mountedRef.current && !open) {
      return;
    }
    mountedRef.current = true;

    const itemSprings = itemEls.map((el) =>
      createSpring({
        from: open ? 0 : 1,
        config: SPRING_CONFIGS.ITEM,
        precision: 0.001,
        onUpdate: (v) => {
          el.style.opacity = `${Math.max(0, Math.min(1, v))}`;
          el.style.transform = `translateY(${((1 - v) * 0.75).toFixed(4)}rem)`;
        },
      }),
    );

    const sheetSpring = createSpring({
      from: open ? 0 : 1,
      config: SPRING_CONFIGS.SHEET,
      precision: 0.001,
      onUpdate: (v) => {
        sheet.style.opacity = `${Math.max(0, Math.min(1, v))}`;
      },
      onRest: () => {
        if (!open) {
          sheet.classList.remove("is-open");
        }
      },
    });

    if (open) {
      sheet.classList.add("is-open");
      setSmoothScrollLocked(true);
      sheetSpring.to(1, { immediate });
      itemSprings.forEach((s, i) => s.to(1, { delay: 140 + i * 50, immediate }));
    } else {
      setSmoothScrollLocked(false);
      sheetSpring.to(0, { immediate });
      itemSprings.forEach((s) => s.to(0, { immediate }));
    }

    return () => {
      sheetSpring.stop();
      itemSprings.forEach((s) => s.stop());
      setSmoothScrollLocked(false);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const logoSrc = assetUrl("hero/ui/grido1-logo.webp");

  return (
    <div
      ref={sheetRef}
      id="mobile-nav-sheet"
      role="dialog"
      aria-modal="true"
      aria-label="Navigation"
    >
      <div className="sheet-header">
        <Link
          href="/"
          className="hero-logo-link"
          aria-label="Grido1 Racing Systems"
          onClick={onClose}
        >
          <img
            src={logoSrc}
            crossOrigin="anonymous"
            width={424}
            height={97}
            className="hero-logo-img"
            alt="Grido1 Racing Systems"
            onError={() => reportAssetFailure(logoSrc)}
          />
        </Link>
        <button
          type="button"
          className="sheet-close"
          aria-label="Close menu"
          onClick={onClose}
        >
          <span />
          <span />
        </button>
      </div>
      <nav className="sheet-nav" aria-label="Mobile Navigation">
        <ul>
          {NAV_LINKS.map((item, i) => (
            <li key={item.href}>
              <Link
                href={item.href}
                ref={(el) => {
                  itemsRef.current[i] = el;
                }}
                className={`sheet-link${activePath === item.href ? " is-active" : ""}`}
                onClick={onClose}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
