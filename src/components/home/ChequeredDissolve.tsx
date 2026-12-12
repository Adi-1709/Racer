"use client";

import React, { useEffect, useRef } from "react";
import { createScrollTrigger, SPRING_CONFIGS } from "@/lib/motion";

function readToken(token: string): string {
  const probe = document.createElement("span");
  probe.style.cssText = `position:absolute;visibility:hidden;color:var(${token})`;
  document.body.appendChild(probe);
  const resolved = getComputedStyle(probe).color;
  probe.remove();
  return resolved;
}

const CELL = 24;
const SOLID_UNTIL = 0.16;
const LIFT = 2;
const ACCENT_SHARE = 0.06;

const noise = (x: number, y: number): number => {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
};

export function ChequeredDissolve({
  carry,
  zIndex = 10,
}: {
  carry: "light" | "dark";
  zIndex?: number;
}) {
  const bandRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const band = bandRef.current;
    const canvas = canvasRef.current;
    if (!band || !canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    // Cache resolved CSS colors & cell size outside the scroll loop
    let surface = readToken(carry === "light" ? "--background" : "--surface-black");
    let accent = readToken("--accent");
    let cell = CELL;
    const syncStyles = () => {
      surface = readToken(carry === "light" ? "--background" : "--surface-black");
      accent = readToken("--accent");
      const customCell = parseFloat(getComputedStyle(band).getPropertyValue("--flag-cell"));
      cell = Number.isFinite(customCell) && customCell > 0 ? customCell : CELL;
    };
    syncStyles();

    let progress = 0;
    let lastRendered = -1;
    let lastW = 0;
    let lastH = 0;

    const render = (force = false) => {
      const width = band.clientWidth;
      const height = band.clientHeight;
      if (!width || !height) return;

      if (!force && width === lastW && height === lastH && Math.abs(progress - lastRendered) < 0.002) {
        return;
      }
      lastW = width;
      lastH = height;
      lastRendered = progress;

      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const cw = Math.round(width * ratio);
      const ch = Math.round(height * ratio);
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, width, height);

      const columns = Math.ceil(width / cell);
      const rows = Math.ceil(height / cell);
      const lift = progress * LIFT;

      // Batch surface rectangles first, then accent rectangles
      context.fillStyle = surface;
      context.beginPath();
      const accentCells: number[] = [];

      for (let y = 0; y < rows; y += 1) {
        const depth = y / Math.max(1, rows - 1) + lift;
        if (depth > 1) break;
        const solid = depth <= SOLID_UNTIL;
        const fade = Math.max(0, Math.min(1, 1 - (depth - SOLID_UNTIL) / (1 - SOLID_UNTIL)));
        if (!solid && fade <= 0) break;
        for (let x = 0; x < columns; x += 1) {
          if (!solid) {
            if ((x + y) % 2 !== 0) continue;
            if (noise(x, y) > fade) continue;
            if (noise(x + 101, y + 57) < ACCENT_SHARE) {
              accentCells.push(x * cell, y * cell);
              continue;
            }
          }
          context.rect(x * cell, y * cell, cell, cell);
        }
      }
      context.fill();

      if (accentCells.length > 0) {
        context.fillStyle = accent;
        context.beginPath();
        for (let i = 0; i < accentCells.length; i += 2) {
          context.rect(accentCells[i], accentCells[i + 1], cell, cell);
        }
        context.fill();
      }
    };

    const st = createScrollTrigger({
      element: band,
      start: "top_bottom",
      end: "top_top",
      scrub: true,
      smoothConfig: SPRING_CONFIGS.TRIGGER,
      onProgress: (v) => {
        progress = v;
        render(false);
      },
    });

    const ro = new ResizeObserver(() => {
      syncStyles();
      render(true);
    });
    ro.observe(band);
    render(true);

    return () => {
      st.destroy();
      ro.disconnect();
    };
  }, [carry]);

  return (
    <div
      ref={bandRef}
      className="chequered-dissolve"
      data-dissolve={carry}
      style={{ zIndex }}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} aria-hidden="true" />
    </div>
  );
}
