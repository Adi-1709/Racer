"use client";

import React, { useMemo, useState } from "react";
import { assetUrl, reportAssetFailure } from "@/lib/assets";
import { JOURNAL_ARTICLES, JournalArticle } from "@/lib/site-data";
import { BracketCorners } from "@/components/BracketPanel";
import { SubpageFooter, SubpageHeader } from "@/components/SubpageChrome";

type CategoryFilter = "ALL" | JournalArticle["category"];

export function JournalClient({ initialSlug }: { initialSlug?: string }) {
  const initialArticle = initialSlug
    ? JOURNAL_ARTICLES.find((a) => a.slug === initialSlug) ?? null
    : null;

  const [category, setCategory] = useState<CategoryFilter>("ALL");
  const [query, setQuery] = useState("");
  const [activeArticle, setActiveArticle] = useState<JournalArticle | null>(initialArticle);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return JOURNAL_ARTICLES.filter((a) => {
      if (category !== "ALL" && a.category !== category) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.excerpt.toLowerCase().includes(q) ||
        a.roundTag.toLowerCase().includes(q)
      );
    });
  }, [category, query]);

  return (
    <div className="g1-page">
      <SubpageHeader />
      <main className="g1-shell">
        <span className="g1-eyebrow">PADDOCK DISPATCH ARCHIVE // 2026</span>
        <h1 className="g1-h1">
          JOURNAL<span style={{ color: "var(--accent)" }}>.</span>
        </h1>
        <p className="g1-lead">
          Engineering notes, qualifying telemetry debriefs, and paddock reports directly from the #012 side of the Mercedes-AMG garage.
        </p>

        {/* Controls */}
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
          <div className="g1-chip-row" role="tablist" aria-label="Filter journal by category">
            {(["ALL", "RACE REPORT", "TELEMETRY", "GARAGE", "FEATURE"] as CategoryFilter[]).map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={category === cat}
                className={`g1-chip${category === cat ? " is-active" : ""}`}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="SEARCH DISPATCHES..."
            aria-label="Search journal dispatches"
            style={{
              minWidth: "15rem",
              padding: "0.6rem 0.9rem",
              border: "1px solid var(--border-muted)",
              background: "var(--surface-muted)",
              color: "var(--foreground)",
              fontSize: "0.8rem",
              textTransform: "uppercase",
            }}
          />
        </div>

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="g1-card" style={{ marginTop: "2rem" }}>
            No matching dispatches found for &ldquo;{query}&rdquo;.
          </div>
        ) : (
          <div className="g1-grid-2" style={{ marginTop: "2rem" }}>
            {filtered.map((article) => {
              const imgSrc = assetUrl(article.imageRel);
              return (
                <article
                  key={article.slug}
                  className="bracket-panel g1-card"
                  style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "1.5rem" }}
                >
                  <BracketCorners />
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.72rem", fontWeight: 700 }}>
                      <span style={{ color: "var(--accent)" }}>{article.roundTag}</span>
                      <span style={{ color: "var(--foreground-muted)" }}>{article.date}</span>
                    </div>
                    <img
                      src={imgSrc}
                      crossOrigin="anonymous"
                      alt={article.title}
                      style={{
                        width: "100%",
                        height: "15rem",
                        objectFit: "cover",
                        objectPosition: "top",
                        marginTop: "1rem",
                      }}
                      onError={() => reportAssetFailure(imgSrc)}
                    />
                    <div style={{ display: "flex", gap: "0.75rem", marginTop: "1rem", fontSize: "0.72rem", color: "var(--foreground-muted)" }}>
                      <span>{article.category}</span>
                      <span>&bull;</span>
                      <span>{article.readTime}</span>
                    </div>
                    <h2 className="g1-h2" style={{ marginTop: "0.45rem", fontSize: "1.75rem" }}>
                      {article.title}
                    </h2>
                    <p style={{ marginTop: "0.65rem", fontSize: "0.85rem", lineHeight: 1.4, color: "var(--foreground-muted)" }}>
                      {article.excerpt}
                    </p>
                  </div>

                  <div style={{ marginTop: "1.5rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <button
                      type="button"
                      className="g1-btn"
                      onClick={() => setActiveArticle(article)}
                    >
                      READ REPORT →
                    </button>
                    <span style={{ fontSize: "0.75rem", fontWeight: 700 }}>
                      {article.metrics[0]?.label}: {article.metrics[0]?.value}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
      <SubpageFooter />

      {activeArticle && (
        <div
          className="g1-modal-center"
          role="dialog"
          aria-modal="true"
          aria-label={activeArticle.title}
          onClick={() => setActiveArticle(null)}
        >
          <article className="g1-modal-box" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span className="g1-eyebrow">{activeArticle.roundTag} // {activeArticle.category}</span>
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                style={{ fontSize: "0.85rem", color: "var(--accent)", fontWeight: 700 }}
              >
                [ CLOSE X ]
              </button>
            </div>
            <h2 className="g1-h2" style={{ marginTop: "0.75rem", fontSize: "2.3rem" }}>
              {activeArticle.title}
            </h2>
            <div style={{ fontSize: "0.75rem", color: "var(--foreground-on-dark-muted)", marginTop: "0.35rem" }}>
              {activeArticle.date} &middot; {activeArticle.readTime}
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))",
                gap: "0.75rem",
                marginTop: "1.25rem",
                padding: "1rem",
                background: "var(--surface-black)",
                border: "1px solid var(--border-on-dark)",
              }}
            >
              {activeArticle.metrics.map((m) => (
                <div key={m.label}>
                  <div style={{ fontSize: "0.68rem", color: "var(--foreground-on-dark-muted)" }}>{m.label}</div>
                  <div className="g1-stat-num" style={{ fontSize: "1.55rem", color: "var(--accent)", marginTop: "0.2rem" }}>
                    {m.value}
                  </div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: "1.25rem", display: "flex", flexDirection: "column", gap: "1rem", fontSize: "0.9rem", lineHeight: 1.55, color: "var(--foreground-on-dark)" }}>
              {activeArticle.paragraphs.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          </article>
        </div>
      )}
    </div>
  );
}
