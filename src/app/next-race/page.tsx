"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { assetUrl, reportAssetFailure } from "@/lib/assets";
import { BracketCorners } from "@/components/BracketPanel";
import { SubpageFooter, SubpageHeader } from "@/components/SubpageChrome";

const SECTORS = [
  {
    id: 1,
    name: "SECTOR 1 // LA SOURCE TO LES COMBES",
    length: "2.24 KM",
    throttle: "89% FULL",
    vMin: "68 KPH (T1)",
    vMax: "349 KPH (KEMMEL)",
    note: "Heavy Z-mode to X-mode active wing flap opening straight out of Raidillon crest to harvest 3.5 tenths along the Kemmel climb.",
  },
  {
    id: 2,
    name: "SECTOR 2 // BRUXELLES TO STAVELOT",
    length: "2.91 KM",
    throttle: "67% FULL",
    vMin: "112 KPH",
    vMax: "294 KPH (POUHON)",
    note: "Sustained lateral commitment through double-left Pouhon (4.9G apex hold). Front ride-height stability is paramount.",
  },
  {
    id: 3,
    name: "SECTOR 3 // BLANCHIMONT TO BUS STOP",
    length: "1.85 KM",
    throttle: "84% FULL",
    vMin: "71 KPH (CHICANE)",
    vMax: "326 KPH",
    note: "Flat-out Blanchimont sweeps lead into 5.6G threshold braking for the final chicane before pit entry.",
  },
];

const SCHEDULE = [
  { day: "FRI", session: "FP1 PRACTICE", time: "13:30 CEST", status: "COMPLETED P2" },
  { day: "FRI", session: "QUALIFYING TARGET", time: "17:00 CEST", status: "READY" },
  { day: "SAT", session: "FP3 TELEMETRY", time: "12:30 CEST", status: "SCHEDULED" },
  { day: "SAT", session: "GRID QUALIFYING", time: "16:00 CEST", status: "SCHEDULED" },
  { day: "SUN", session: "BELGIAN GRAND PRIX (44 LAPS)", time: "15:00 CEST", status: "LIGHTS OUT" },
];

export default function NextRacePage() {
  const [sectorIdx, setSectorIdx] = useState(0);
  const [dayFilter, setDayFilter] = useState<"ALL" | "FRI" | "SAT" | "SUN">("ALL");
  const [wingMode, setWingMode] = useState<"X-MODE" | "Z-MODE">("X-MODE");
  const [countdown, setCountdown] = useState({ d: "04", h: "18", m: "24", s: "12" });

  useEffect(() => {
    // Live second-by-second countdown oscillator for live race weekend readout
    let totalSeconds = 4 * 86400 + 18 * 3600 + 24 * 60 + 12;
    const id = window.setInterval(() => {
      totalSeconds = totalSeconds > 0 ? totalSeconds - 1 : 4 * 86400;
      const d = Math.floor(totalSeconds / 86400);
      const h = Math.floor((totalSeconds % 86400) / 3600);
      const m = Math.floor((totalSeconds % 3600) / 60);
      const s = totalSeconds % 60;
      setCountdown({
        d: String(d).padStart(2, "0"),
        h: String(h).padStart(2, "0"),
        m: String(m).padStart(2, "0"),
        s: String(s).padStart(2, "0"),
      });
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const currentSector = SECTORS[sectorIdx];
  const visibleSessions =
    dayFilter === "ALL" ? SCHEDULE : SCHEDULE.filter((item) => item.day === dayFilter);
  const spaSrc = assetUrl("hero/ui/circuit-spa.webp");

  return (
    <div className="g1-page">
      <SubpageHeader />
      <main className="g1-shell">
        <div style={{ display: "grid", gap: "2rem", gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))", alignItems: "center" }}>
          <div>
            <span className="g1-eyebrow">ROUND 13 // LIVE WEEKEND BRIEFING</span>
            <h1 className="g1-h1">BELGIAN GP</h1>
            <p className="g1-lead">
              Circuit de Spa-Francorchamps &middot; 27 Jul 2026 &middot; 44 Laps &middot; 7.004 km through the Ardennes elevation drops.
            </p>

            {/* Live countdown grid */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "0.75rem", marginTop: "1.75rem", maxWidth: "28rem" }}>
              {[
                { k: "DAYS", v: countdown.d },
                { k: "HRS", v: countdown.h },
                { k: "MIN", v: countdown.m },
                { k: "SEC", v: countdown.s },
              ].map((u) => (
                <div key={u.k} className="g1-card" style={{ padding: "0.9rem", textAlign: "center" }}>
                  <div className="g1-stat-num" style={{ color: "var(--accent)" }}>{u.v}</div>
                  <div style={{ fontSize: "0.68rem", color: "var(--foreground-muted)", marginTop: "0.3rem" }}>{u.k}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="bracket-panel" style={{ background: "var(--surface-black)", color: "var(--foreground-on-dark)", padding: "1.75rem" }}>
            <BracketCorners stroke="var(--accent)" />
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.72rem", fontWeight: 700 }}>
              <span style={{ color: "var(--accent)" }}>TRACK SCHEMATIC // 7.004 KM</span>
              <span>LAP RECORD 1:44.701</span>
            </div>
            <div style={{ padding: "1.75rem 0", display: "flex", justifyContent: "center" }}>
              <img
                src={spaSrc}
                crossOrigin="anonymous"
                width={312}
                height={199}
                alt="Spa-Francorchamps circuit layout"
                style={{ width: "min(100%, 20rem)", height: "auto", filter: "invert(1) brightness(1.6)" }}
                onError={() => reportAssetFailure(spaSrc)}
              />
            </div>

            {/* Active Aero Toggle */}
            <div style={{ borderTop: "1px solid var(--border-on-dark)", paddingTop: "1rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
                <span style={{ fontSize: "0.72rem", color: "var(--foreground-on-dark-muted)" }}>
                  ACTIVE AERO SIMULATOR:
                </span>
                <div className="g1-chip-row">
                  {(["X-MODE", "Z-MODE"] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      className={`g1-chip${wingMode === m ? " is-active" : ""}`}
                      onClick={() => setWingMode(m)}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginTop: "0.85rem", fontSize: "0.8rem" }}>
                <div>
                  <span style={{ color: "var(--foreground-on-dark-muted)" }}>STRAIGHT SPEED: </span>
                  <strong style={{ color: "var(--accent)" }}>{wingMode === "X-MODE" ? "349 KPH" : "321 KPH"}</strong>
                </div>
                <div>
                  <span style={{ color: "var(--foreground-on-dark-muted)" }}>CORNER DF: </span>
                  <strong>{wingMode === "X-MODE" ? "-31% DRAG" : "MAX LOAD"}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="g1-divider" />

        {/* Interactive Sector Breakdown */}
        <section aria-label="Circuit Sector Analysis">
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: "1rem" }}>
            <div>
              <span className="g1-eyebrow">ARDENNES TELEMETRY SECTORS</span>
              <h2 className="g1-h2" style={{ marginTop: "0.35rem" }}>CIRCUIT BREAKDOWN</h2>
            </div>
            <div className="g1-chip-row">
              {SECTORS.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  className={`g1-chip${sectorIdx === idx ? " is-active" : ""}`}
                  onClick={() => setSectorIdx(idx)}
                >
                  SECTOR {s.id}
                </button>
              ))}
            </div>
          </div>

          <div className="g1-card" style={{ marginTop: "1.25rem" }}>
            <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--accent)" }}>{currentSector.name}</div>
            <div className="g1-grid-3" style={{ marginTop: "1rem" }}>
              <div>
                <div style={{ fontSize: "0.72rem", color: "var(--foreground-muted)" }}>SECTOR LENGTH</div>
                <div className="g1-stat-num" style={{ marginTop: "0.3rem" }}>{currentSector.length}</div>
              </div>
              <div>
                <div style={{ fontSize: "0.72rem", color: "var(--foreground-muted)" }}>FULL THROTTLE</div>
                <div className="g1-stat-num" style={{ marginTop: "0.3rem", color: "var(--accent)" }}>{currentSector.throttle}</div>
              </div>
              <div>
                <div style={{ fontSize: "0.72rem", color: "var(--foreground-muted)" }}>SPEED WINDOW</div>
                <div style={{ fontFamily: "var(--font-display)", fontSize: "1.65rem", fontWeight: 700, marginTop: "0.4rem" }}>
                  {currentSector.vMin} → {currentSector.vMax}
                </div>
              </div>
            </div>
            <p style={{ marginTop: "1.1rem", fontSize: "0.85rem", color: "var(--foreground-muted)", lineHeight: 1.45 }}>
              {currentSector.note}
            </p>
          </div>
        </section>

        <div className="g1-divider" />

        {/* Session Timetable */}
        <section aria-label="Weekend Session Timetable">
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: "1rem" }}>
            <div>
              <span className="g1-eyebrow">WEEKEND TIMETABLE // BELGIUM</span>
              <h2 className="g1-h2" style={{ marginTop: "0.35rem" }}>SESSION SCHEDULE</h2>
            </div>
            <div className="g1-chip-row">
              {(["ALL", "FRI", "SAT", "SUN"] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  className={`g1-chip${dayFilter === d ? " is-active" : ""}`}
                  onClick={() => setDayFilter(d)}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem", marginTop: "1.25rem" }}>
            {visibleSessions.map((item, i) => (
              <div
                key={i}
                className="g1-card"
                style={{
                  display: "grid",
                  gridTemplateColumns: "4rem 1fr auto auto",
                  alignItems: "center",
                  gap: "1rem",
                  padding: "1rem 1.25rem",
                }}
              >
                <span style={{ fontWeight: 700, color: "var(--accent)", fontSize: "0.85rem" }}>{item.day}</span>
                <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1.2rem" }}>
                  {item.session}
                </span>
                <span style={{ fontSize: "0.85rem", color: "var(--foreground-muted)" }}>{item.time}</span>
                <span style={{ fontSize: "0.72rem", fontWeight: 700, padding: "0.3rem 0.65rem", border: "1px solid var(--border-muted)" }}>
                  {item.status}
                </span>
              </div>
            ))}
          </div>

          <div style={{ marginTop: "2rem" }}>
            <Link href="/season" className="g1-btn">
              FULL 2026 SEASON MATRIX →
            </Link>
          </div>
        </section>
      </main>
      <SubpageFooter />
    </div>
  );
}
