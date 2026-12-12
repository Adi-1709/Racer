"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { assetUrl, reportAssetFailure } from "@/lib/assets";
import { useStore } from "@/lib/store-context";
import { MobileNavSheet } from "./MobileNavSheet";

const DESKTOP_NAV = [
  { href: "/driver", label: "Driver" },
  { href: "/season", label: "SEASON" },
  { href: "/journal", label: "journal" },
  { href: "/next-race", label: "next race" },
  { href: "/store", label: "store" },
];

export function SubpageHeader({ dark = false }: { dark?: boolean }) {
  const pathname = usePathname();
  const { totalCount, openDrawer } = useStore();
  const [sheetOpen, setSheetOpen] = useState(false);
  const logoSrc = assetUrl("hero/ui/grido1-logo.webp");

  return (
    <>
      <header className="g1-subhead">
        <div
          className="hero-masthead"
          style={dark ? { color: "var(--foreground-on-dark)" } : undefined}
        >
          <Link href="/" className="hero-logo-link" aria-label="Grido1 Racing Systems">
            <img
              src={logoSrc}
              crossOrigin="anonymous"
              width={424}
              height={97}
              className="hero-logo-img"
              alt="Grido1 Racing Systems"
              style={dark ? { filter: "invert(1) brightness(2)" } : undefined}
              onError={() => reportAssetFailure(logoSrc)}
            />
          </Link>

          <nav className="hero-nav-desktop" aria-label="Primary">
            <ul>
              {DESKTOP_NAV.map((item) => {
                const isActive =
                  pathname === item.href ||
                  (item.href !== "/" && pathname.startsWith(`${item.href}/`));
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={`hero-nav-link${isActive ? " is-active" : ""}`}
                      style={dark && !isActive ? { color: "var(--foreground-on-dark)" } : undefined}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            <button
              type="button"
              className={`g1-bag-btn${totalCount > 0 ? " has-items" : ""}`}
              onClick={openDrawer}
              aria-label={`Open kit bag with ${totalCount} items`}
            >
              <span>BAG</span>
              <span>[{totalCount}]</span>
            </button>
            <Link
              href="/garage"
              className={`hero-garage-link${pathname === "/garage" ? " is-active" : ""}`}
              style={dark && pathname !== "/garage" ? { color: "var(--foreground-on-dark)" } : undefined}
            >
              <span aria-hidden="true">[&nbsp;</span>Garage<span aria-hidden="true">&nbsp;&rarr; ]</span>
            </Link>
            <button
              type="button"
              className="hero-burger"
              aria-label="Open menu"
              aria-expanded={sheetOpen}
              aria-controls="mobile-nav-sheet"
              onClick={() => setSheetOpen(true)}
            >
              <span style={dark ? { background: "var(--foreground-on-dark)" } : undefined} />
              <span style={dark ? { background: "var(--foreground-on-dark)" } : undefined} />
            </button>
          </div>
        </div>
      </header>

      <MobileNavSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        activePath={pathname}
      />
    </>
  );
}

export function SubpageFooter() {
  return (
    <footer
      style={{
        borderTop: "1px solid var(--border-on-dark)",
        background: "var(--surface-black)",
        color: "var(--foreground-on-dark)",
        padding: "2.5rem 2rem",
        textTransform: "uppercase",
      }}
    >
      <div
        style={{
          maxWidth: "90rem",
          margin: "0 auto",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "1.5rem",
          fontSize: "0.8rem",
        }}
      >
        <div style={{ color: "var(--foreground-on-dark-faint)" }}>
          &copy; 2026 GRID01 Racing Systems &middot; Kimi Antonelli // Driver_012
        </div>
        <nav style={{ display: "flex", flexWrap: "wrap", gap: "1.5rem" }} aria-label="Footer Quick Links">
          <Link href="/">Home</Link>
          <Link href="/driver">Driver</Link>
          <Link href="/season">Season</Link>
          <Link href="/journal">Journal</Link>
          <Link href="/next-race">Next Race</Link>
          <Link href="/store">Store</Link>
          <Link href="/garage">Garage</Link>
          <Link href="/legal" style={{ color: "var(--accent)" }}>
            Legal Documents
          </Link>
        </nav>
      </div>
    </footer>
  );
}
