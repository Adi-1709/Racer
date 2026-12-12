"use client";

import React, { useMemo, useState } from "react";
import { assetUrl, reportAssetFailure } from "@/lib/assets";
import { STORE_PRODUCTS, StoreProduct } from "@/lib/site-data";
import { useStore } from "@/lib/store-context";
import { BracketCorners } from "@/components/BracketPanel";
import { SubpageFooter, SubpageHeader } from "@/components/SubpageChrome";

type CategoryFilter = "ALL" | StoreProduct["category"];
type SortOrder = "FEATURED" | "ASC" | "DESC";

function ProductCard({ product }: { product: StoreProduct }) {
  const { addItem } = useStore();
  const [size, setSize] = useState(product.sizes[0]);
  const [edition, setEdition] = useState(product.editions[0]);
  const imgSrc = assetUrl(product.imageRel);

  return (
    <article
      className="bracket-panel g1-card"
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "1.5rem",
      }}
    >
      <BracketCorners />
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.7rem", fontWeight: 700 }}>
          <span style={{ color: "var(--accent)" }}>{product.accentCode}</span>
          <span style={{ color: "var(--foreground-muted)" }}>{product.tag}</span>
        </div>

        <div style={{ position: "relative", marginTop: "0.9rem", background: "var(--surface-black)", overflow: "hidden" }}>
          <img
            src={imgSrc}
            crossOrigin="anonymous"
            alt={product.name}
            style={{ width: "100%", height: "15rem", objectFit: "cover", objectPosition: "center" }}
            onError={() => reportAssetFailure(imgSrc)}
          />
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "0.75rem", marginTop: "1rem" }}>
          <h2 className="g1-h2" style={{ fontSize: "1.45rem" }}>{product.name}</h2>
          <span className="g1-stat-num" style={{ fontSize: "1.65rem", color: "var(--accent)", whiteSpace: "nowrap" }}>
            €{product.price}
          </span>
        </div>

        <p style={{ marginTop: "0.55rem", fontSize: "0.8rem", color: "var(--foreground-muted)", lineHeight: 1.4 }}>
          {product.description}
        </p>

        {/* Selectors */}
        <div style={{ marginTop: "1rem", display: "flex", flexDirection: "column", gap: "0.65rem" }}>
          <div>
            <div style={{ fontSize: "0.68rem", color: "var(--foreground-muted)", marginBottom: "0.3rem" }}>SIZE / SCALE</div>
            <div className="g1-chip-row">
              {product.sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`g1-chip${size === s ? " is-active" : ""}`}
                  style={{ padding: "0.35rem 0.65rem", fontSize: "0.7rem" }}
                  onClick={() => setSize(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div style={{ fontSize: "0.68rem", color: "var(--foreground-muted)", marginBottom: "0.3rem" }}>SPECIFICATION</div>
            <div className="g1-chip-row">
              {product.editions.map((ed) => (
                <button
                  key={ed}
                  type="button"
                  className={`g1-chip${edition === ed ? " is-active" : ""}`}
                  style={{ padding: "0.35rem 0.65rem", fontSize: "0.7rem" }}
                  onClick={() => setEdition(ed)}
                >
                  {ed}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <button
        type="button"
        className="g1-btn"
        style={{ width: "100%", marginTop: "1.25rem" }}
        onClick={() =>
          addItem({
            slug: product.slug,
            name: product.name,
            category: product.category,
            price: product.price,
            size,
            edition,
            accentCode: product.accentCode,
          })
        }
      >
        ADD TO KIT BAG +
      </button>
    </article>
  );
}

export default function StorePage() {
  const [cat, setCat] = useState<CategoryFilter>("ALL");
  const [sort, setSort] = useState<SortOrder>("FEATURED");
  const { totalCount, openDrawer } = useStore();

  const visibleProducts = useMemo(() => {
    const base =
      cat === "ALL" ? STORE_PRODUCTS : STORE_PRODUCTS.filter((p) => p.category === cat);
    if (sort === "ASC") return [...base].sort((a, b) => a.price - b.price);
    if (sort === "DESC") return [...base].sort((a, b) => b.price - a.price);
    return base;
  }, [cat, sort]);

  return (
    <div className="g1-page">
      <SubpageHeader />
      <main className="g1-shell">
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: "1.5rem" }}>
          <div>
            <span className="g1-eyebrow">GRIDO1 RACING SYSTEMS // CAPSULE 012</span>
            <h1 className="g1-h1">
              STORE<span style={{ color: "var(--accent)" }}>.</span>
            </h1>
            <p className="g1-lead">
              Limited paddock issue garments, 1:2 Bell HP77 carbon-gold replicas, and circuit telemetry lithographs. Use promo code <strong style={{ color: "var(--foreground)" }}>KIMI12</strong> in the kit bag for 12% paddock privilege.
            </p>
          </div>
          <button type="button" className="g1-btn" onClick={openDrawer}>
            OPEN KIT BAG ({totalCount}) →
          </button>
        </div>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "1rem",
            marginTop: "2rem",
          }}
        >
          <div className="g1-chip-row">
            {(["ALL", "HELMETS", "APPAREL", "PRINTS"] as CategoryFilter[]).map((c) => (
              <button
                key={c}
                type="button"
                className={`g1-chip${cat === c ? " is-active" : ""}`}
                onClick={() => setCat(c)}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="g1-chip-row">
            {(
              [
                ["FEATURED", "FEATURED"],
                ["ASC", "PRICE ↑"],
                ["DESC", "PRICE ↓"],
              ] as [SortOrder, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={`g1-chip${sort === key ? " is-active" : ""}`}
                onClick={() => setSort(key)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="g1-grid-3" style={{ marginTop: "2rem" }}>
          {visibleProducts.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      </main>
      <SubpageFooter />
    </div>
  );
}
