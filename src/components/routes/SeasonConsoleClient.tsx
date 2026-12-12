"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { SEASON_2026_CALENDAR, SeasonRace } from "@/lib/site-data";
import { BracketCorners } from "@/components/BracketPanel";
import { SubpageFooter, SubpageHeader } from "@/components/SubpageChrome";

type FilterKind = "ALL" | "WINS" | "PODIUMS" | "UPCOMING";

export function SeasonConsoleClient() {
  const params = useSearchParams();
  const initialRoundNum = Number(params.get("round")) || 13;
  const initialRace =
    SEASON_2026_CALENDAR.find((r) => r.round === initialRoundNum) ||
    SEASON_2026_CALENDAR[12];

  const [filter, setFilter] = useState<FilterKind>("ALL");
  const [selected, setSelected] = useState<SeasonRace>(initialRace);

  const filteredRaces = useMemo(() => {
    switch (filter) {
      case "WINS":
        return SEASON_2026_CALENDAR.filter((r) => r.finish === "P1");
      case "PODIUMS":
        return SEASON_2026_CALENDAR.filter(
          (r) => r.finish === "P1" || r.finish === "P2" || r.finish === "P3",
        );
      case "UPCOMING":
        return SEASON_2026_CALENDAR.filter((r) => r.status !== "completed");
      default:
        return SEASON_2026_CALENDAR;
    }
  }, [filter]);

  return (
    <div className="g1-page g1-page--dark">
      <SubpageHeader dark />
      <main className="g1-shell">
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: "1.5rem" }}>
          <div>
            <span className="g1-eyebrow">FIA FORMULA ONE WORLD CHAMPIONSHIP // F1 2026</span>
            <h1 className="g1-h1" style={{ color: "var(--accent)" }}>
              SEASON TELEMETRY<span style={{ color: "var(--foreground-on-dark)" }}>.</span>
            </h1>
            <p className="g1-lead">
              Select any round below to inspect qualifying position, classification, top speed trap, and sector-by-sector pace across Kimi&apos;s rookie championship campaign.
            </p>
          </div>
          <Link href="/next-race" className="g1-btn">
            ROUND 13 LIVE HUB →
          </Link>
        </div>

        {/* Summary KPI Strip */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
            gap: "1rem",
            marginTop: "2rem",
          }}
        >
          {[
            { label: "CHAMPIONSHIP", val: "P1", accent: true },
            { label: "POINTS TOTAL", val: "118", accent: false },
            { label: "SEASON WINS", val: "6", accent: false },
            { label: "PODIUM FINISHES", val: "9", accent: false },
            { label: "PEAK SPEED TRAP", val: "349 KPH", accent: true },
          ].map((k) => (
            <div key={k.label} className="g1-card">
              <div style={{ fontSize: "0.72rem", color: "var(--foreground-on-dark-muted)" }}>{k.label}</div>
              <div
                className="g1-stat-num"
                style={{ marginTop: "0.45rem", color: k.accent ? "var(--accent)" : undefined }}
              >
                {k.val}
              </div>
            </div>
          ))}
        </div>

        <div className="g1-divider" />

        {/* Selected Round Telemetry Inspector + Round List */}
        <div
          style={{
            display: "grid",
            gap: "2rem",
            gridTemplateColumns: "repeat(auto-fit, minmax(310px, 1fr))",
            alignItems: "start",
          }}
        >
          {/* Inspector */}
          <div className="bracket-panel g1-card" style={{ padding: "1.75rem", color: "var(--foreground-on-dark)" }}>
            <BracketCorners stroke="var(--accent)" />
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.75rem", fontWeight: 700 }}>
              <span style={{ color: "var(--accent)" }}>
                ROUND {String(selected.round).padStart(2, "0")} // {selected.status}
              </span>
              <span style={{ color: "var(--foreground-on-dark-muted)" }}>{selected.date}</span>
            </div>

            <h2 className="g1-h2" style={{ marginTop: "0.65rem" }}>{selected.gp}</h2>
            <div style={{ fontSize: "0.85rem", color: "var(--foreground-on-dark-muted)", marginTop: "0.25rem" }}>
              {selected.circuit} — {selected.country}
            </div>

            <div className="g1-divider" style={{ margin: "1.25rem 0" }} />

            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "0.75rem" }}>
              <div>
                <div style={{ fontSize: "0.68rem", color: "var(--foreground-on-dark-muted)" }}>QUALI</div>
                <div className="g1-stat-num" style={{ fontSize: "1.85rem", marginTop: "0.25rem" }}>
                  {selected.quali || "TBD"}
                </div>
              </div>
              <div>
                <div style={{ fontSize: "0.68rem", color: "var(--foreground-on-dark-muted)" }}>FINISH</div>
                <div
                  className="g1-stat-num"
                  style={{ fontSize: "1.85rem", marginTop: "0.25rem", color: "var(--accent)" }}
                >
                  {selected.finish || "UP NEXT"}
                </div>
              </div>
              <div>
                <div style={{ fontSize: "0.68rem", color: "var(--foreground-on-dark-muted)" }}>POINTS</div>
                <div className="g1-stat-num" style={{ fontSize: "1.85rem", marginTop: "0.25rem" }}>
                  +{selected.points}
                </div>
              </div>
              <div>
                <div style={{ fontSize: "0.68rem", color: "var(--foreground-on-dark-muted)" }}>VMAX</div>
                <div className="g1-stat-num" style={{ fontSize: "1.85rem", marginTop: "0.25rem" }}>
                  {selected.topSpeedKph}
                </div>
              </div>
            </div>

            {/* Sector Pace Matrix */}
            <div style={{ marginTop: "1.5rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--accent)" }}>
                SECTOR EFFICIENCY INDEX
              </div>
              {selected.sectorPace.map((val, idx) => (
                <div key={idx}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.72rem", marginBottom: "0.25rem" }}>
                    <span>SECTOR {idx + 1}</span>
                    <span>{val} PTS</span>
                  </div>
                  <div style={{ height: "5px", background: "var(--border-on-dark)" }}>
                    <div
                      style={{
                        height: "100%",
                        width: `${val}%`,
                        background: "var(--accent)",
                        transition: "width 280ms cubic-bezier(0.2, 0, 0, 1)",
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <p style={{ marginTop: "1.25rem", fontSize: "0.82rem", color: "var(--foreground-on-dark-muted)", lineHeight: 1.45 }}>
              {selected.summary}
            </p>

            {selected.fastestLap && (
              <div
                style={{
                  marginTop: "1rem",
                  padding: "0.65rem 0.9rem",
                  border: "1px solid var(--border-on-dark)",
                  fontSize: "0.75rem",
                  display: "flex",
                  justifyContent: "space-between",
                }}
              >
                <span style={{ color: "var(--foreground-on-dark-muted)" }}>BEST LAP TRACE</span>
                <strong style={{ color: "var(--accent)" }}>{selected.fastestLap}</strong>
              </div>
            )}
          </div>

          {/* Round Selector Grid */}
          <div>
            <div className="g1-chip-row" style={{ marginBottom: "1rem" }}>
              {(
                [
                  ["ALL", "ALL ROUNDS (15)"],
                  ["WINS", "WINS (6)"],
                  ["PODIUMS", "PODIUMS (9)"],
                  ["UPCOMING", "UPCOMING"],
                ] as [FilterKind, string][]
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  className={`g1-chip${filter === key ? " is-active" : ""}`}
                  onClick={() => setFilter(key)}
                >
                  {label}
                </button>
              ))}
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
              {filteredRaces.map((r) => {
                const isSelected = selected.round === r.round;
                return (
                  <button
                    key={r.round}
                    type="button"
                    onClick={() => setSelected(r)}
                    style={{
                      width: "100%",
                      textAlign: "left",
                      padding: "0.95rem 1.15rem",
                      background: isSelected ? "var(--surface-dark-raised)" : "var(--surface-dark)",
                      border: `1px solid ${isSelected ? "var(--accent)" : "var(--border-on-dark)"}`,
                      display: "grid",
                      gridTemplateColumns: "3.5rem 1fr auto auto",
                      alignItems: "center",
                      gap: "1rem",
                      transition: "border-color 150ms cubic-bezier(0.2, 0, 0, 1)",
                    }}
                  >
                    <span style={{ fontSize: "0.75rem", color: isSelected ? "var(--accent)" : "var(--foreground-on-dark-muted)", fontWeight: 700 }}>
                      R{String(r.round).padStart(2, "0")}
                    </span>
                    <div>
                      <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1.15rem" }}>
                        {r.gp}
                      </div>
                      <div style={{ fontSize: "0.72rem", color: "var(--foreground-on-dark-muted)" }}>
                        {r.circuit} &middot; {r.date}
                      </div>
                    </div>
                    <span
                      style={{
                        fontFamily: "var(--font-display)",
                        fontWeight: 700,
                        fontSize: "1.1rem",
                        color: r.status === "live" || r.finish === "P1" ? "var(--accent)" : "var(--foreground-on-dark)",
                      }}
                    >
                      {r.status === "live" ? "LIVE NEXT" : r.finish || "SCHED"}
                    </span>
                    <span style={{ fontSize: "0.78rem", color: "var(--foreground-on-dark-muted)", minWidth: "3.2rem", textAlign: "right" }}>
                      +{r.points} PTS
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </main>
      <SubpageFooter />
    </div>
  );
}
