"use client";

import React, { useState } from "react";
import { SubpageFooter, SubpageHeader } from "@/components/SubpageChrome";

const DOCS = {
  PRIVACY: {
    title: "PRIVACY & TELEMETRY NOTICE",
    updated: "EFFECTIVE // JULY 2026",
    sections: [
      {
        h: "01. SITE & SESSION STORAGE",
        p: "GRIDO1 Racing Systems stores your interactive kit bag state locally inside browser localStorage under key grido1-bag-v1. No external advertising trackers or behavioral cookies are embedded across the experience.",
      },
      {
        h: "02. MEDIA & FONT DELIVERY",
        p: "Display typography (Oswald & Space Grotesk) and glTF / HDRI helmet assets are streamed via CDN endpoints solely to render the WebGL driver canvas and interactive 3D Garage inspection viewer.",
      },
    ],
  },
  TERMS: {
    title: "TERMS OF USE & LICENSING",
    updated: "EFFECTIVE // JULY 2026",
    sections: [
      {
        h: "01. EDITORIAL & TRADEMARKS",
        p: "GRIDO1 Racing Systems, driver_012 marks, photography, and 3D telemetry geometries remain protected intellectual property for non-commercial editorial showcase and official kit reservations.",
      },
      {
        h: "02. KIT RESERVATIONS",
        p: "Store reservations generated in the interactive kit bag represent specification requests allocated from capsule stock upon confirmation.",
      },
    ],
  },
} as const;

export default function LegalPage() {
  const [tab, setTab] = useState<"PRIVACY" | "TERMS">("PRIVACY");
  const active = DOCS[tab];

  return (
    <div className="g1-page">
      <SubpageHeader />
      <main className="g1-shell">
        <span className="g1-eyebrow">GRIDO1 RACING SYSTEMS // COMPLIANCE</span>
        <h1 className="g1-h1">
          LEGAL DOCUMENTS<span style={{ color: "var(--accent)" }}>.</span>
        </h1>
        <div className="g1-chip-row" style={{ marginTop: "1.5rem" }}>
          {(["PRIVACY", "TERMS"] as const).map((k) => (
            <button
              key={k}
              type="button"
              className={`g1-chip${tab === k ? " is-active" : ""}`}
              onClick={() => setTab(k)}
            >
              {k === "PRIVACY" ? "PRIVACY POLICY" : "TERMS OF USE"}
            </button>
          ))}
        </div>

        <div className="g1-card" style={{ marginTop: "1.75rem", padding: "2rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.75rem", fontWeight: 700 }}>
            <span style={{ color: "var(--accent)" }}>{active.title}</span>
            <span style={{ color: "var(--foreground-muted)" }}>{active.updated}</span>
          </div>
          <div className="g1-divider" />
          <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
            {active.sections.map((s) => (
              <section key={s.h}>
                <h2 className="g1-h2" style={{ fontSize: "1.4rem" }}>{s.h}</h2>
                <p style={{ marginTop: "0.5rem", fontSize: "0.9rem", color: "var(--foreground-muted)", lineHeight: 1.5 }}>
                  {s.p}
                </p>
              </section>
            ))}
          </div>
        </div>
      </main>
      <SubpageFooter />
    </div>
  );
}
