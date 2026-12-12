"use client";

import React, { useState } from "react";
import Link from "next/link";
import { assetUrl, reportAssetFailure } from "@/lib/assets";
import { TIMELINE_ENTRIES } from "@/lib/site-data";
import { BracketCorners } from "@/components/BracketPanel";
import { SubpageFooter, SubpageHeader } from "@/components/SubpageChrome";

type TelemetryMode = "QUALI" | "RACE" | "WET";

const TELEMETRY_MODES: Record<
  TelemetryMode,
  {
    label: string;
    code: string;
    reaction: string;
    lateral: string;
    brakePeak: string;
    throttleSmoothness: number;
    tyreManagement: number;
    ersRecovery: number;
    note: string;
  }
> = {
  QUALI: {
    label: "QUALIFYING PACE",
    code: "MODE // X-PUSH-01",
    reaction: "0.142 S",
    lateral: "5.8 G",
    brakePeak: "148 BAR",
    throttleSmoothness: 97,
    tyreManagement: 89,
    ersRecovery: 94,
    note: "Single-lap battery deploy maximized through high-speed apex transitions; aggressive differential preload.",
  },
  RACE: {
    label: "RACE STINT TRIM",
    code: "MODE // STINT-02",
    reaction: "0.158 S",
    lateral: "5.2 G",
    brakePeak: "136 BAR",
    throttleSmoothness: 95,
    tyreManagement: 98,
    ersRecovery: 99,
    note: "Sustained tyre carcass temperature preservation paired with continuous MGU-K harvest across heavy braking zones.",
  },
  WET: {
    label: "WET INTERMEDIATE",
    code: "MODE // WET-TRACK",
    reaction: "0.149 S",
    lateral: "4.1 G",
    brakePeak: "112 BAR",
    throttleSmoothness: 99,
    tyreManagement: 96,
    ersRecovery: 91,
    note: "Softened torque pedal progression for standing water stability and early traction pickup out of hairpins.",
  },
};

const FEEDER_RECORDS = [
  { yr: "2024", series: "FIA FORMULA 2", team: "PREMA RACING", result: "MULTIPLE FEATURE WINS // MERCEDES F1 CONTRACT" },
  { yr: "2023", series: "FORMULA REGIONAL EU", team: "PREMA RACING", result: "CHAMPION — 5 WINS, 11 PODIUMS" },
  { yr: "2022", series: "ITALIAN F4 & ADAC F4", team: "PREMA RACING", result: "DOUBLE CHAMPION — 22 VICTORIES" },
  { yr: "2019–2021", series: "FIA EUROPEAN KARTING", team: "MERCEDES JUNIOR", result: "2X EUROPEAN OK CHAMPION" },
];

export function DriverProfileClient() {
  const [mode, setMode] = useState<TelemetryMode>("QUALI");
  const active = TELEMETRY_MODES[mode];

  return (
    <div className="g1-page">
      <SubpageHeader />
      <main className="g1-shell">
        <div style={{ display: "grid", gap: "2.5rem", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", alignItems: "center" }}>
          <div>
            <span className="g1-eyebrow">DRIVER_012 // MERCEDES-AMG PETRONAS F1</span>
            <h1 className="g1-h1">KIMI ANTONELLI</h1>
            <p className="g1-lead">
              Born 25 August 2006 in Bologna, Italy. Signed by the Mercedes Junior Programme at twelve, progressing directly from karting dominance and double Formula 4 championships into Lead Factory Driver for the 2026 Formula 1 regulation era.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.85rem", marginTop: "1.75rem" }}>
              <Link href="/garage" className="g1-btn">
                INSPECT HELMET &amp; W17 →
              </Link>
              <Link href="/season" className="g1-chip">
                2026 TELEMETRY LOG
              </Link>
              <Link href="/store" className="g1-chip">
                012 STORE KIT
              </Link>
            </div>
          </div>

          <div
            className="bracket-panel"
            style={{
              background: "var(--surface-muted)",
              padding: "1.5rem",
              minHeight: "22rem",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <BracketCorners />
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.75rem", fontWeight: 700 }}>
              <span style={{ color: "var(--accent)" }}>BIOMETRIC &amp; KIT STATUS</span>
              <span>BOLOGNA // ITA</span>
            </div>
            <img
              src={assetUrl("paddock/portrait.webp")}
              crossOrigin="anonymous"
              alt="Kimi Antonelli driver dossier portrait"
              style={{
                width: "100%",
                height: "16rem",
                objectFit: "cover",
                objectPosition: "top",
                margin: "1rem 0",
              }}
              onError={() => reportAssetFailure(assetUrl("paddock/portrait.webp"))}
            />
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "0.75rem", fontSize: "0.75rem" }}>
              <div>
                <div style={{ color: "var(--foreground-muted)" }}>CAR NO</div>
                <strong style={{ fontSize: "1.1rem" }}>#012</strong>
              </div>
              <div>
                <div style={{ color: "var(--foreground-muted)" }}>STANDINGS</div>
                <strong style={{ fontSize: "1.1rem", color: "var(--accent)" }}>P1 // 118</strong>
              </div>
              <div>
                <div style={{ color: "var(--foreground-muted)" }}>PODIUMS</div>
                <strong style={{ fontSize: "1.1rem" }}>9 (6 WIN)</strong>
              </div>
            </div>
          </div>
        </div>

        <div className="g1-divider" />

        {/* Interactive Telemetry Mode Switcher */}
        <section aria-label="Interactive Driver Telemetry Profile">
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: "1rem" }}>
            <div>
              <span className="g1-eyebrow">LIVE TELEMETRY SIMULATION // {active.code}</span>
              <h2 className="g1-h2" style={{ marginTop: "0.4rem" }}>DRIVING TELEMETRY PROFILE</h2>
            </div>
            <div className="g1-chip-row" role="tablist" aria-label="Telemetry setup mode">
              {(["QUALI", "RACE", "WET"] as TelemetryMode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  role="tab"
                  aria-selected={mode === m}
                  className={`g1-chip${mode === m ? " is-active" : ""}`}
                  onClick={() => setMode(m)}
                >
                  {TELEMETRY_MODES[m].label}
                </button>
              ))}
            </div>
          </div>

          <div className="g1-grid-3" style={{ marginTop: "1.5rem" }}>
            <div className="g1-card">
              <div style={{ fontSize: "0.75rem", color: "var(--foreground-muted)" }}>LIGHTS REACTION TIME</div>
              <div className="g1-stat-num" style={{ marginTop: "0.5rem", color: "var(--accent)" }}>{active.reaction}</div>
            </div>
            <div className="g1-card">
              <div style={{ fontSize: "0.75rem", color: "var(--foreground-muted)" }}>PEAK CORNERING LOAD</div>
              <div className="g1-stat-num" style={{ marginTop: "0.5rem" }}>{active.lateral}</div>
            </div>
            <div className="g1-card">
              <div style={{ fontSize: "0.75rem", color: "var(--foreground-muted)" }}>PEAK BRAKE PRESSURE</div>
              <div className="g1-stat-num" style={{ marginTop: "0.5rem" }}>{active.brakePeak}</div>
            </div>
          </div>

          <div className="g1-card" style={{ marginTop: "1.5rem" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {[
                { name: "THROTTLE PICKUP LINEARITY", val: active.throttleSmoothness },
                { name: "TYRE CARCASS THERMAL MANAGEMENT", val: active.tyreManagement },
                { name: "MGU-K REGENERATION CONSISTENCY", val: active.ersRecovery },
              ].map((bar) => (
                <div key={bar.name}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem", fontWeight: 700, marginBottom: "0.35rem" }}>
                    <span>{bar.name}</span>
                    <span>{bar.val} / 100</span>
                  </div>
                  <div style={{ height: "6px", background: "var(--border-muted)", overflow: "hidden" }}>
                    <div
                      style={{
                        height: "100%",
                        width: `${bar.val}%`,
                        background: "var(--accent)",
                        transition: "width 300ms cubic-bezier(0.2, 0, 0, 1)",
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <p style={{ marginTop: "1.25rem", fontSize: "0.85rem", color: "var(--foreground-muted)", lineHeight: 1.4 }}>
              {active.note}
            </p>
          </div>
        </section>

        <div className="g1-divider" />

        {/* Feeder Series & Timeline Milestones */}
        <section aria-label="Career Progression Archive">
          <span className="g1-eyebrow">CAREER PROGRESSION // 2012–2026</span>
          <h2 className="g1-h2" style={{ marginTop: "0.4rem", marginBottom: "1.5rem" }}>FROM KARTS TO FORMULA 1</h2>

          <div className="g1-grid-2">
            {FEEDER_RECORDS.map((rec) => (
              <div key={rec.yr} className="g1-card">
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.75rem", fontWeight: 700 }}>
                  <span style={{ color: "var(--accent)" }}>{rec.yr}</span>
                  <span style={{ color: "var(--foreground-muted)" }}>{rec.team}</span>
                </div>
                <div style={{ fontFamily: "var(--font-display)", fontSize: "1.65rem", fontWeight: 700, marginTop: "0.45rem" }}>
                  {rec.series}
                </div>
                <div style={{ fontSize: "0.85rem", marginTop: "0.5rem" }}>{rec.result}</div>
              </div>
            ))}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: "1rem", marginTop: "2rem" }}>
            {TIMELINE_ENTRIES.map((t) => (
              <div key={t.year} className="g1-card" style={{ padding: "0.75rem" }}>
                <img
                  src={assetUrl(`timeline/${t.year}.webp`)}
                  crossOrigin="anonymous"
                  alt={t.alt}
                  style={{ width: "100%", height: "7rem", objectFit: "cover", objectPosition: "top" }}
                  onError={() => reportAssetFailure(assetUrl(`timeline/${t.year}.webp`))}
                />
                <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1.25rem", marginTop: "0.5rem", color: "var(--accent)" }}>
                  {t.year}
                </div>
                <div style={{ fontSize: "0.7rem", color: "var(--foreground-muted)", marginTop: "0.2rem" }}>
                  {t.lead || t.alt}
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
      <SubpageFooter />
    </div>
  );
}
