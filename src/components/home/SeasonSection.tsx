"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import {
  CIRCUIT_MARKERS,
  CIRCUIT_PATH,
  CIRCUIT_STEP,
  CORNER_MARK_SIZE,
  CORNER_MARKS,
  DRIFT_MS,
  FLAG_CUT,
  FLAG_DIAMONDS,
  GRID_AXIS_Y,
  GRID_AXES_X,
  GRID_DASH,
  GRID_OVERRUN,
  GRID_STROKE,
  HUB,
  LAP_CENTRELINE,
  LAP_LENGTH,
  LAP_MASK_WIDTH,
  MAP_VIEW,
  mapToArtboard,
  PING_MS,
  PING_REACH,
  RINGS,
  TRACK_BOX,
  TRACK_RIBBON,
  TURN_POINTS,
  TURNS,
} from "@/lib/circuit-data";
import { DOT_LATTICE, DOT_RADIUS, DOTS } from "@/lib/packed-dots";
import {
  attachTextReveal,
  createRevealController,
  createTween,
  EASINGS,
  isReducedMotion,
  SPRING_CONFIGS,
} from "@/lib/motion";
import { ChequeredDissolve } from "./ChequeredDissolve";

function readToken(token: string): string {
  const probe = document.createElement("span");
  probe.style.cssText = `position:absolute;visibility:hidden;color:var(${token})`;
  document.body.appendChild(probe);
  const resolved = getComputedStyle(probe).color;
  probe.remove();
  return resolved;
}

const parseHex = (value: string): [number, number, number] | null => {
  const hex = value.trim().replace("#", "");
  if (hex.length !== 6) return null;
  const n = Number.parseInt(hex, 16);
  if (Number.isNaN(n)) return null;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

const tokenToRgb = (token: string): [number, number, number] => {
  const str = readToken(token);
  if (str.startsWith("#")) return parseHex(str) || [255, 255, 255];
  const nums = str.match(/[\d.]+/g);
  if (nums && nums.length >= 3) {
    return [Number(nums[0]), Number(nums[1]), Number(nums[2])];
  }
  return [255, 255, 255];
};

const mixRgb = (
  a: [number, number, number],
  b: [number, number, number],
  t: number,
): [number, number, number] => [
  Math.round(a[0] + (b[0] - a[0]) * t),
  Math.round(a[1] + (b[1] - a[1]) * t),
  Math.round(a[2] + (b[2] - a[2]) * t),
];

const cssRgb = ([r, g, b]: [number, number, number]) => `rgb(${r} ${g} ${b})`;
const rgba = ([r, g, b]: [number, number, number], alpha: number) =>
  `rgb(${r} ${g} ${b} / ${alpha})`;

export function SeasonSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageFrameRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const mapSvgRef = useRef<SVGSVGElement>(null);
  const dotsCanvasRef = useRef<HTMLCanvasElement>(null);
  const traceCanvasRef = useRef<HTMLCanvasElement>(null);

  const line0Ref = useRef<HTMLSpanElement>(null);
  const line1Ref = useRef<HTMLSpanElement>(null);
  const dotRef = useRef<HTMLSpanElement>(null);
  const ruleRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLParagraphElement>(null);
  const plateRef = useRef<HTMLAnchorElement>(null);
  const globeMeridianRef = useRef<SVGEllipseElement>(null);
  const f1Ref = useRef<HTMLSpanElement>(null);
  const yrRef = useRef<HTMLSpanElement>(null);
  const dtRefs = useRef<(HTMLElement | null)[]>([]);
  const ddRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const section = sectionRef.current;
    const stageFrame = stageFrameRef.current;
    const stage = stageRef.current;
    const mapSvg = mapSvgRef.current;
    const dotsCanvas = dotsCanvasRef.current;
    const traceCanvas = traceCanvasRef.current;
    if (!section || !stageFrame || !stage || !mapSvg || !dotsCanvas || !traceCanvas) return;

    const traceContext = traceCanvas.getContext("2d");
    const reduced = isReducedMotion();

    // Populate Season SVG cleanly
    mapSvg.innerHTML = "";
    const svgNS = "http://www.w3.org/2000/svg";
    const svgEl = (tag: string, attrs: Record<string, string | number> = {}) => {
      const el = document.createElementNS(svgNS, tag);
      for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, `${v}`);
      return el;
    };

    const defs = svgEl("defs");
    const cutMask = svgEl("mask", {
      id: "season-track-cut",
      maskUnits: "userSpaceOnUse",
      x: -1000,
      y: -1000,
      width: 5000,
      height: 4000,
    });
    cutMask.appendChild(svgEl("rect", { x: -1000, y: -1000, width: 5000, height: 4000, fill: "white" }));
    cutMask.appendChild(
      svgEl("rect", {
        x: -FLAG_CUT.along / 2,
        y: -FLAG_CUT.across / 2,
        width: FLAG_CUT.along,
        height: FLAG_CUT.across,
        fill: "black",
        transform: `translate(${FLAG_CUT.x} ${FLAG_CUT.y}) rotate(${FLAG_CUT.angle})`,
      }),
    );
    defs.appendChild(cutMask);

    const lapMask = svgEl("mask", {
      id: "season-lap-mask",
      maskUnits: "userSpaceOnUse",
      x: -1000,
      y: -1000,
      width: 5000,
      height: 4000,
    });
    const lapMaskPath = svgEl("path", {
      d: LAP_CENTRELINE,
      fill: "none",
      stroke: "white",
      "stroke-width": LAP_MASK_WIDTH,
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "stroke-dasharray": LAP_LENGTH + 60,
      "stroke-dashoffset": 60 + LAP_LENGTH,
    });
    lapMask.appendChild(lapMaskPath);
    defs.appendChild(lapMask);
    mapSvg.appendChild(defs);

    const gridGroup = svgEl("g", { id: "grid" });
    const gridLines: SVGElement[] = [];
    for (const x of GRID_AXES_X) {
      const line = svgEl("line", {
        x1: x,
        y1: -GRID_OVERRUN,
        x2: x,
        y2: MAP_VIEW.height + GRID_OVERRUN,
        stroke: "var(--map-grid)",
        "stroke-width": GRID_STROKE,
        "stroke-dasharray": GRID_DASH,
        "stroke-dashoffset": 0,
      });
      gridGroup.appendChild(line);
      gridLines.push(line);
    }
    {
      const line = svgEl("line", {
        x1: -GRID_OVERRUN,
        y1: GRID_AXIS_Y,
        x2: MAP_VIEW.width + GRID_OVERRUN,
        y2: GRID_AXIS_Y,
        stroke: "var(--map-grid)",
        "stroke-width": GRID_STROKE,
        "stroke-dasharray": GRID_DASH,
        "stroke-dashoffset": 0,
      });
      gridGroup.appendChild(line);
      gridLines.push(line);
    }
    for (const ring of RINGS) {
      gridGroup.appendChild(
        svgEl("circle", {
          cx: HUB.x,
          cy: HUB.y,
          r: ring.r,
          fill: "none",
          stroke: ring.ghost ? "var(--map-grid-ghost)" : "var(--map-grid)",
          "stroke-width": ring.width,
        }),
      );
    }
    const pingCircle = svgEl("circle", {
      cx: HUB.x,
      cy: HUB.y,
      r: HUB.r,
      fill: "none",
      stroke: "var(--accent)",
      "stroke-width": GRID_STROKE,
      opacity: 0,
    });
    gridGroup.appendChild(pingCircle);
    for (const [cx, cy] of CORNER_MARKS) {
      gridGroup.appendChild(
        svgEl("rect", {
          x: cx,
          y: cy,
          width: CORNER_MARK_SIZE,
          height: CORNER_MARK_SIZE,
          fill: "var(--map-mark)",
        }),
      );
    }
    gridGroup.appendChild(
      svgEl("circle", {
        cx: HUB.x,
        cy: HUB.y,
        r: HUB.r,
        fill: "var(--map-mark)",
      }),
    );
    mapSvg.appendChild(gridGroup);

    const trackGroup = svgEl("g", { mask: "url(#season-track-cut)" });
    trackGroup.appendChild(svgEl("path", { d: TRACK_RIBBON, fill: "var(--foreground-on-dark)" }));
    const accentTrackGroup = svgEl("g", { mask: "url(#season-lap-mask)" });
    accentTrackGroup.appendChild(svgEl("path", { d: TRACK_RIBBON, fill: "var(--accent)" }));
    trackGroup.appendChild(accentTrackGroup);
    mapSvg.appendChild(trackGroup);

    const markersGroup = svgEl("g", { id: "markers" });
    for (const turn of TURNS) {
      markersGroup.appendChild(
        svgEl("polygon", {
          points: TURN_POINTS,
          fill: "var(--accent)",
          transform: `translate(${turn.x} ${turn.y}) rotate(${turn.angle})`,
        }),
      );
    }
    markersGroup.appendChild(svgEl("path", { d: FLAG_DIAMONDS, fill: "var(--map-mark)" }));
    mapSvg.appendChild(markersGroup);

    const fitStage = () => {
      const w = stageFrame.clientWidth || window.innerWidth;
      const h = stageFrame.clientHeight || window.innerHeight;
      let scale: number;
      let tx: number;
      let ty: number;
      if (w >= 1024) {
        scale = Math.max(w / 1440, h / 800);
        tx = (w - 1440 * scale) / 2;
        ty = (h - 800 * scale) / 2;
      } else {
        scale = w / TRACK_BOX.width;
        tx = w / 2 - TRACK_BOX.cx * scale;
        ty = h / 2 - TRACK_BOX.cy * scale;
      }
      stage.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`;

      const coarse = window.matchMedia("(hover: none) and (pointer: coarse)").matches;
      const ratio = coarse ? 1 : Math.min(window.devicePixelRatio || 1, 2);
      const tw = Math.round(1440 * ratio);
      const th = Math.round(800 * ratio);
      if (traceCanvas.width !== tw || traceCanvas.height !== th) {
        traceCanvas.width = tw;
        traceCanvas.height = th;
      }
      traceContext?.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    fitStage();

    // Circuit timing & trace
    const LAP_MS = 6000;
    const LINE_WIDTH = 5.9;
    const GLOW_WIDTH = 15;
    const HEAD_UNITS = 210;
    const COOL_MS = 800;
    const MARKER_POP_UNITS = 90;
    const CORNER_BRAKE = 9;
    const CUT_CENTRE = mapToArtboard(FLAG_CUT.x, FLAG_CUT.y);
    const CUT_SCALE = 1438.43 / 2560;
    const CUT_ALONG = FLAG_CUT.along * CUT_SCALE;
    const CUT_ACROSS = FLAG_CUT.across * CUT_SCALE;

    const CUMULATIVE = CIRCUIT_PATH.reduce<number[]>((acc, point, index) => {
      if (index === 0) return [0];
      const prev = CIRCUIT_PATH[index - 1];
      acc.push(acc[index - 1] + Math.hypot(point[0] - prev[0], point[1] - prev[1]));
      return acc;
    }, []);
    const TOTAL = CUMULATIVE[CUMULATIVE.length - 1];

    const TIME_AT = (() => {
      const count = CIRCUIT_PATH.length;
      const turn = new Array<number>(count).fill(0);
      for (let i = 1; i < count - 1; i += 1) {
        const [ax, ay] = CIRCUIT_PATH[i - 1];
        const [bx, by] = CIRCUIT_PATH[i];
        const [cx, cy] = CIRCUIT_PATH[i + 1];
        const ux = bx - ax, uy = by - ay, vx = cx - bx, vy = cy - by;
        const lengths = (Math.hypot(ux, uy) || 1) * (Math.hypot(vx, vy) || 1);
        turn[i] = Math.acos(Math.min(1, Math.max(-1, (ux * vx + uy * vy) / lengths)));
      }
      const win = 6;
      const smoothed = turn.map((_, i) => {
        let sum = 0, n = 0;
        for (let j = Math.max(0, i - win); j <= Math.min(count - 1, i + win); j += 1) {
          sum += turn[j];
          n += 1;
        }
        return sum / n;
      });
      const accumulated = [0];
      for (let i = 1; i < count; i += 1) {
        const span = CUMULATIVE[i] - CUMULATIVE[i - 1];
        const speed = 1 / (1 + CORNER_BRAKE * smoothed[i]);
        accumulated.push(accumulated[i - 1] + span / speed);
      }
      const total = accumulated[count - 1] || 1;
      return accumulated.map((value) => value / total);
    })();

    const distanceAtTime = (time: number) => {
      if (time <= 0) return 0;
      if (time >= 1) return TOTAL;
      let low = 0, high = TIME_AT.length - 1;
      while (low < high - 1) {
        const mid = (low + high) >> 1;
        if (TIME_AT[mid] <= time) low = mid;
        else high = mid;
      }
      const span = TIME_AT[high] - TIME_AT[low] || 1;
      const ratio = (time - TIME_AT[low]) / span;
      return CUMULATIVE[low] + (CUMULATIVE[high] - CUMULATIVE[low]) * ratio;
    };

    const accentRgb = tokenToRgb("--accent");
    const whiteRgb = tokenToRgb("--foreground-on-dark");
    const brightRgb = mixRgb(accentRgb, whiteRgb, 0.55);
    const dotRgb = tokenToRgb("--map-dot");
    const tracePalette = { accent: accentRgb, white: whiteRgb, bright: brightRgb };

    const trailUpTo = (distance: number): [number, number][] => {
      const out: [number, number][] = [];
      for (let i = 0; i < CIRCUIT_PATH.length; i += 1) {
        if (CUMULATIVE[i] <= distance) {
          out.push([CIRCUIT_PATH[i][0], CIRCUIT_PATH[i][1]]);
          continue;
        }
        const a = CIRCUIT_PATH[i - 1], b = CIRCUIT_PATH[i];
        const ratio = (distance - CUMULATIVE[i - 1]) / (CUMULATIVE[i] - CUMULATIVE[i - 1]);
        out.push([a[0] + (b[0] - a[0]) * ratio, a[1] + (b[1] - a[1]) * ratio]);
        break;
      }
      return out;
    };

    const strokePoints = (
      ctx: CanvasRenderingContext2D,
      points: [number, number][],
      scale: number,
      from = 0,
    ) => {
      ctx.beginPath();
      ctx.moveTo(points[from][0] * scale, points[from][1] * scale);
      for (let i = from + 1; i < points.length; i += 1) {
        ctx.lineTo(points[i][0] * scale, points[i][1] * scale);
      }
      ctx.stroke();
    };

    const drawTrail = (
      ctx: CanvasRenderingContext2D,
      points: [number, number][],
      scale: number,
      minWidth: number,
      glow: boolean,
      heat: number,
    ) => {
      if (points.length < 2) return;
      const width = Math.max(minWidth, LINE_WIDTH * scale);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      if (glow) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.strokeStyle = rgba(tracePalette.accent, 0.05);
        ctx.lineWidth = GLOW_WIDTH * scale;
        strokePoints(ctx, points, scale);
        ctx.strokeStyle = rgba(tracePalette.accent, 0.1);
        ctx.lineWidth = GLOW_WIDTH * 0.45 * scale;
        strokePoints(ctx, points, scale);
        ctx.restore();
      }
      const head = Math.max(2, Math.round(HEAD_UNITS / CIRCUIT_STEP));
      const from = Math.max(0, points.length - head);
      const tip = points[points.length - 1];
      const hot = ctx.createLinearGradient(
        points[from][0] * scale,
        points[from][1] * scale,
        tip[0] * scale,
        tip[1] * scale,
      );
      hot.addColorStop(0, rgba(tracePalette.accent, 0));
      hot.addColorStop(0.45, rgba(tracePalette.accent, 0.9));
      hot.addColorStop(1, rgba(mixRgb(tracePalette.accent, tracePalette.bright, heat), 1));
      ctx.strokeStyle = hot;
      ctx.lineWidth = width;
      strokePoints(ctx, points, scale, from);

      const coreFrom = Math.max(0, points.length - Math.round(head * 0.42));
      if (points.length - coreFrom > 1) {
        const core = ctx.createLinearGradient(
          points[coreFrom][0] * scale,
          points[coreFrom][1] * scale,
          tip[0] * scale,
          tip[1] * scale,
        );
        core.addColorStop(0, rgba(tracePalette.bright, 0));
        core.addColorStop(1, rgba(tracePalette.white, 0.95 * heat));
        ctx.strokeStyle = core;
        ctx.lineWidth = Math.max(minWidth * 0.6, width * 0.38);
        strokePoints(ctx, points, scale, coreFrom);
      }
    };

    let heatRef = 1;
    let reticleArmed = false;

    const renderLap = (progress: number) => {
      if (!traceContext) return;
      const distance = distanceAtTime(progress);
      const reveal = 1 - distance / TOTAL;
      lapMaskPath.style.strokeDashoffset = `${60 + reveal * LAP_LENGTH}`;

      const points = trailUpTo(distance);
      const heat = heatRef;
      traceContext.clearRect(0, 0, 1440, 800);
      if (points.length > 1) {
        drawTrail(traceContext, points, 1, 0.6, true, heat);
        const [tx, ty] = points[points.length - 1];
        traceContext.save();
        traceContext.globalCompositeOperation = "lighter";
        const spark = traceContext.createRadialGradient(tx, ty, 0, tx, ty, LINE_WIDTH * 2.6);
        spark.addColorStop(0, rgba(tracePalette.white, 0.85 * heat));
        spark.addColorStop(0.35, rgba(tracePalette.bright, 0.4 * heat));
        spark.addColorStop(1, rgba(tracePalette.accent, 0));
        traceContext.fillStyle = spark;
        traceContext.beginPath();
        traceContext.arc(tx, ty, LINE_WIDTH * 2.6, 0, Math.PI * 2);
        traceContext.fill();
        traceContext.restore();
      }
      traceContext.save();
      traceContext.translate(CUT_CENTRE[0], CUT_CENTRE[1]);
      traceContext.rotate((FLAG_CUT.angle * Math.PI) / 180);
      traceContext.clearRect(-CUT_ALONG / 2, -CUT_ACROSS / 2, CUT_ALONG, CUT_ACROSS);
      traceContext.restore();

      for (const marker of CIRCUIT_MARKERS) {
        if (distance < marker.d) continue;
        const age = Math.min(1, (distance - marker.d) / MARKER_POP_UNITS);
        const radius = 12 + (1 - age) * 14;
        const glow = traceContext.createRadialGradient(marker.x, marker.y, 0, marker.x, marker.y, radius);
        glow.addColorStop(0, rgba(tracePalette.bright, 0.5 + 0.45 * (1 - age)));
        glow.addColorStop(0.45, rgba(tracePalette.accent, 0.32));
        glow.addColorStop(1, rgba(tracePalette.accent, 0));
        traceContext.save();
        traceContext.globalCompositeOperation = "lighter";
        traceContext.fillStyle = glow;
        traceContext.beginPath();
        traceContext.arc(marker.x, marker.y, radius, 0, Math.PI * 2);
        traceContext.fill();
        traceContext.restore();
        if (age < 1) {
          traceContext.strokeStyle = rgba(tracePalette.bright, (1 - age) * 0.6);
          traceContext.lineWidth = 1;
          traceContext.beginPath();
          traceContext.arc(marker.x, marker.y, 9 + age * 20, 0, Math.PI * 2);
          traceContext.stroke();
        }
      }
    };

    // Halftone + Reticle Engine
    const MAX_RATIO = window.matchMedia("(hover: none) and (pointer: coarse)").matches ? 1 : 2;
    const MIN_LEVEL = 0.02;
    const CLOCK_MS = 2000;
    const POINTER_HEAT = 0.95;
    const RETICLE_OPEN = 420;
    const RETICLE_SETTLE = 900;
    const SPREAD_OPEN = 0.38;
    const SPREAD_SHUT = 0.09;
    const RETICLE_ARM = 0.82;
    const RETICLE_CORE = 54;
    const POINTER_TRAIL = 0.07;
    const POINTER_RISE = 0.14;
    const POINTER_FALL = 0.3;
    const approach = (from: number, to: number, dt: number, tau: number) =>
      from + (to - from) * (1 - Math.exp(-dt / tau));
    const CHEQUER_FILL = 1;
    const CHEQUER_SEED = 0.7;
    const falloff = (t: number) => {
      if (t >= 1) return 0;
      const u = 1 - t;
      return u * u;
    };

    const dotIndex = (() => {
      const { columns, rows, count } = DOTS;
      let minI = Infinity, maxI = -Infinity, minJ = Infinity, maxJ = -Infinity;
      for (let i = 0; i < count; i += 1) {
        if (columns[i] < minI) minI = columns[i];
        if (columns[i] > maxI) maxI = columns[i];
        if (rows[i] < minJ) minJ = rows[i];
        if (rows[i] > maxJ) maxJ = rows[i];
      }
      const w = maxI - minI + 1;
      const h = maxJ - minJ + 1;
      const cell = new Int32Array(w * h).fill(-1);
      for (let i = 0; i < count; i += 1) {
        cell[(rows[i] - minJ) * w + (columns[i] - minI)] = i;
      }
      return { cell, w, h, minI, minJ };
    })();

    const dotParams = { threshold: 0.34, radius: 170, fade: 0.9 };
    const dotPalette = { dot: dotRgb, accent: accentRgb, bright: brightRgb, white: whiteRgb };
    const levelArr = new Float32Array(DOTS.count);
    const activeArr = new Int32Array(DOTS.count);
    const inListArr = new Uint8Array(DOTS.count);
    let activeCount = 0;
    let bakedCanvas: HTMLCanvasElement | null = null;
    let dirtyDots = true;
    let spreadRef = 0;
    let lastDotNow = 0;
    const pointerLight = { x: 0, y: 0, heat: 0 };
    const targetLight = { x: 0, y: 0, on: false };

    const drawDots = () => {
      if (!dotsCanvas || !bakedCanvas || !dotsCanvas.width) return;
      const context = dotsCanvas.getContext("2d");
      if (!context) return;
      const p = dotParams;
      const scale = dotsCanvas.width / MAP_VIEW.width;
      context.setTransform(scale, 0, 0, scale, 0, 0);
      context.clearRect(0, 0, MAP_VIEW.width, MAP_VIEW.height);
      context.drawImage(bakedCanvas, 0, 0, MAP_VIEW.width, MAP_VIEW.height);

      const { points, columns, rows } = DOTS;
      const { accent, bright, white } = dotPalette;
      const box = DOT_RADIUS * 2 + 1;
      const span = 1 - p.threshold || 1;
      let drew = 0;
      for (let k = 0; k < activeCount; k += 1) {
        const idx = activeArr[k];
        if (levelArr[idx] < p.threshold) continue;
        context.clearRect(points[idx * 2] - DOT_RADIUS - 0.5, points[idx * 2 + 1] - DOT_RADIUS - 0.5, box, box);
        drew += 1;
      }
      if (!drew) return;

      for (let k = 0; k < activeCount; k += 1) {
        const idx = activeArr[k];
        const value = levelArr[idx];
        if (value < p.threshold) continue;
        if ((columns[idx] + rows[idx]) & 1) continue;

        const t = Math.min(1, (value - p.threshold) / span);
        const side = DOT_LATTICE.pitchX * (CHEQUER_SEED + (CHEQUER_FILL - CHEQUER_SEED) * t);
        context.fillStyle = cssRgb(value > 0.8 ? white : value > 0.5 ? bright : mixRgb(accent, bright, value));
        context.fillRect(points[idx * 2] - side / 2, points[idx * 2 + 1] - side / 2, side, side);
      }
    };

    const bakeDots = () => {
      const width = dotsCanvas.clientWidth;
      const height = dotsCanvas.clientHeight;
      if (!width || !height) return;
      const ratio = Math.min(window.devicePixelRatio || 1, MAX_RATIO);
      const w = Math.round(width * ratio);
      const h = Math.round(height * ratio);
      if (dotsCanvas.width !== w || dotsCanvas.height !== h) {
        dotsCanvas.width = w;
        dotsCanvas.height = h;
      }
      bakedCanvas = bakedCanvas || document.createElement("canvas");
      bakedCanvas.width = w;
      bakedCanvas.height = h;
      const context = bakedCanvas.getContext("2d");
      if (!context) return;
      const scale = w / MAP_VIEW.width;
      context.setTransform(scale, 0, 0, scale, 0, 0);
      context.clearRect(0, 0, MAP_VIEW.width, MAP_VIEW.height);

      const { points, count } = DOTS;
      context.fillStyle = cssRgb(dotPalette.dot);
      context.beginPath();
      for (let i = 0; i < count; i += 1) {
        const x = points[i * 2];
        const y = points[i * 2 + 1];
        context.moveTo(x + DOT_RADIUS, y);
        context.arc(x, y, DOT_RADIUS, 0, Math.PI * 2);
      }
      context.fill();
      dirtyDots = true;
      drawDots();
    };

    const lightDots = () => {
      const { points } = DOTS;
      const add = (i: number, value: number) => {
        if (value <= MIN_LEVEL) return;
        if (value > levelArr[i]) levelArr[i] = value;
        if (!inListArr[i]) {
          inListArr[i] = 1;
          activeArr[activeCount] = i;
          activeCount += 1;
        }
      };

      const addPoint = (source: { x: number; y: number; heat: number }, reach: number) => {
        if (source.heat <= 0.01) return;
        const { cell, w, h, minI, minJ } = dotIndex;
        const i0 = Math.floor((source.x - reach - DOT_LATTICE.originX) / DOT_LATTICE.pitchX);
        const i1 = Math.ceil((source.x + reach - DOT_LATTICE.originX) / DOT_LATTICE.pitchX);
        const j0 = Math.floor((source.y - reach - DOT_LATTICE.originY) / DOT_LATTICE.pitchY);
        const j1 = Math.ceil((source.y + reach - DOT_LATTICE.originY) / DOT_LATTICE.pitchY);
        for (let j = Math.max(minJ, j0); j <= Math.min(minJ + h - 1, j1); j += 1) {
          const row = (j - minJ) * w;
          for (let i = Math.max(minI, i0); i <= Math.min(minI + w - 1, i1); i += 1) {
            const idx = cell[row + (i - minI)];
            if (idx < 0) continue;
            const d = Math.hypot(points[idx * 2] - source.x, points[idx * 2 + 1] - source.y);
            add(idx, falloff(d / reach) * source.heat);
          }
        }
      };

      const source = pointerLight;
      if (source.heat <= 0.01) return;
      const { cell, w, h, minI, minJ } = dotIndex;
      const ci = Math.round((source.x - DOT_LATTICE.originX) / DOT_LATTICE.pitchX);
      const cj = Math.round((source.y - DOT_LATTICE.originY) / DOT_LATTICE.pitchY);
      const arm = RETICLE_ARM * source.heat;
      const reach = RETICLE_OPEN * spreadRef;

      if (reach > 1 && cj >= minJ && cj < minJ + h) {
        const row = (cj - minJ) * w;
        const span = Math.ceil(reach / DOT_LATTICE.pitchX);
        const from = Math.max(minI, ci - span);
        const to = Math.min(minI + w - 1, ci + span);
        for (let i = from; i <= to; i += 1) {
          const idx = cell[row + (i - minI)];
          if (idx < 0) continue;
          const d = Math.abs(points[idx * 2] - source.x);
          add(idx, (1 - d / reach) * arm);
        }
      }
      if (reach > 1 && ci >= minI && ci < minI + w) {
        const span = Math.ceil(reach / DOT_LATTICE.pitchY);
        const from = Math.max(minJ, cj - span);
        const to = Math.min(minJ + h - 1, cj + span);
        for (let j = from; j <= to; j += 1) {
          const idx = cell[(j - minJ) * w + (ci - minI)];
          if (idx < 0) continue;
          const d = Math.abs(points[idx * 2 + 1] - source.y);
          add(idx, (1 - d / reach) * arm);
        }
      }
      addPoint(source, RETICLE_CORE);
    };

    const frameDots = () => {
      const now = performance.now();
      const dt = lastDotNow ? Math.min(0.1, (now - lastDotNow) / 1000) : 0;
      lastDotNow = now;
      const wanted = targetLight.on ? POINTER_HEAT : 0;
      if (pointerLight.heat <= 0.001 && wanted > 0) {
        pointerLight.x = targetLight.x;
        pointerLight.y = targetLight.y;
      } else if (dt > 0) {
        const px = pointerLight.x;
        const py = pointerLight.y;
        pointerLight.x = approach(px, targetLight.x, dt, POINTER_TRAIL);
        pointerLight.y = approach(py, targetLight.y, dt, POINTER_TRAIL);
        const speed = Math.hypot(pointerLight.x - px, pointerLight.y - py) / dt;
        const wantedSpread = Math.max(0, 1 - speed / RETICLE_SETTLE);
        spreadRef = approach(
          spreadRef,
          wantedSpread,
          dt,
          wantedSpread > spreadRef ? SPREAD_OPEN : SPREAD_SHUT,
        );
      }
      pointerLight.heat = approach(
        pointerLight.heat,
        wanted,
        dt,
        wanted > pointerLight.heat ? POINTER_RISE : POINTER_FALL,
      );
      if (pointerLight.heat < 0.005) {
        pointerLight.heat = 0;
        spreadRef = 0;
      }

      const decay = Math.exp(-dt / Math.max(0.05, dotParams.fade / 3));
      let write = 0;
      for (let k = 0; k < activeCount; k += 1) {
        const idx = activeArr[k];
        const value = levelArr[idx] * decay;
        if (value > MIN_LEVEL) {
          levelArr[idx] = value;
          activeArr[write] = idx;
          write += 1;
        } else {
          levelArr[idx] = 0;
          inListArr[idx] = 0;
        }
      }
      const before = activeCount;
      activeCount = write;
      lightDots();
      if (activeCount === 0 && before === 0 && !dirtyDots) return;
      dirtyDots = false;
      drawDots();
    };

    bakeDots();
    const dotsClock = createTween({
      duration: CLOCK_MS,
      easing: EASINGS.linear,
      loop: true,
      onUpdate: frameDots,
    });

    const noHoverQuery = window.matchMedia("(hover: none)");
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !reticleArmed || noHoverQuery.matches || reduced) {
        targetLight.on = false;
        return;
      }
      const stackInner = section.closest(".stack-inner") as HTMLElement | null;
      if (stackInner && stackInner.style.visibility === "hidden") {
        targetLight.on = false;
        return;
      }
      const sr = section.getBoundingClientRect();
      const inside =
        e.clientX >= sr.left &&
        e.clientX <= sr.right &&
        e.clientY >= sr.top &&
        e.clientY <= sr.bottom;
      if (!inside) {
        targetLight.on = false;
        return;
      }
      const cr = dotsCanvas.getBoundingClientRect();
      if (!cr.width || !cr.height) return;
      targetLight.x = ((e.clientX - cr.left) / cr.width) * MAP_VIEW.width;
      targetLight.y = ((e.clientY - cr.top) / cr.height) * MAP_VIEW.height;
      targetLight.on = true;
    };
    const onPointerLeave = () => {
      targetLight.on = false;
    };
    const onBlur = () => {
      targetLight.on = false;
    };

    if (!noHoverQuery.matches && !reduced) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      document.addEventListener("pointerleave", onPointerLeave);
      window.addEventListener("blur", onBlur);
    }

    const globeTween = createTween({
      duration: 10000,
      easing: EASINGS.linear,
      loop: true,
      onUpdate: (u) => {
        globeMeridianRef.current?.setAttribute(
          "rx",
          `${Math.max(0.5, Math.abs(Math.cos(u * Math.PI * 2)) * 18)}`,
        );
      },
    });
    const gridTween = createTween({
      duration: DRIFT_MS,
      easing: EASINGS.linear,
      loop: true,
      onUpdate: (u) => {
        const offset = `${(u * 20.5).toFixed(3)}`;
        for (const line of gridLines) line.setAttribute("stroke-dashoffset", offset);
      },
    });
    const pingTween = createTween({
      duration: PING_MS,
      easing: EASINGS.easeOutQuad,
      loop: true,
      onUpdate: (v) => {
        pingCircle.setAttribute("r", `${HUB.r + v * PING_REACH}`);
        pingCircle.setAttribute("opacity", `${0.4 * (1 - v) * (1 - v)}`);
      },
    });

    const seasonIO = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          if (!reduced) {
            globeTween.start();
            gridTween.start();
            pingTween.start();
            dotsClock.start();
          }
        } else {
          globeTween.pause();
          gridTween.pause();
          pingTween.pause();
          dotsClock.pause();
          targetLight.on = false;
        }
      }
    });
    seasonIO.observe(section);

    let lapTriggered = false;
    let activeLapTween: ReturnType<typeof createTween> | null = null;
    let activeCoolTween: ReturnType<typeof createTween> | null = null;

    const lapIO = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !lapTriggered) {
            lapTriggered = true;
            lapIO.disconnect();
            if (reduced) {
              heatRef = 0;
              renderLap(1);
              return;
            }
            activeLapTween = createTween({
              duration: LAP_MS,
              easing: EASINGS.easeInOutSine,
              onUpdate: (u) => renderLap(u),
              onComplete: () => {
                activeCoolTween = createTween({
                  duration: COOL_MS,
                  easing: EASINGS.easeOutCubic,
                  onUpdate: (u) => {
                    heatRef = 1 - u;
                    renderLap(1);
                  },
                  onComplete: () => {
                    heatRef = 0;
                    renderLap(1);
                    reticleArmed = true;
                  },
                });
                activeCoolTween.start();
              },
            });
            activeLapTween.start();
          }
        }
      },
      { threshold: 0.35 },
    );
    lapIO.observe(stageFrame);

    // Copy + plate forward reveals
    const sLine0 = line0Ref.current ? attachTextReveal(line0Ref.current) : null;
    const sLine1 = line1Ref.current ? attachTextReveal(line1Ref.current) : null;
    const sDot = dotRef.current
      ? createRevealController(dotRef.current, { fromY: null, config: SPRING_CONFIGS.REVEAL, mode: "forward" })
      : null;
    const sRule = ruleRef.current
      ? createRevealController(ruleRef.current, { fromY: null, fromScaleX: 0, config: SPRING_CONFIGS.REVEAL, mode: "forward" })
      : null;
    const sIntro = introRef.current ? attachTextReveal(introRef.current) : null;
    const sPlate = plateRef.current
      ? createRevealController(plateRef.current, { fromY: "0.75rem", config: SPRING_CONFIGS.REVEAL, mode: "forward" })
      : null;
    const sF1 = f1Ref.current ? attachTextReveal(f1Ref.current) : null;
    const sYr = yrRef.current ? attachTextReveal(yrRef.current) : null;
    const sDts = dtRefs.current.map((el) => (el ? attachTextReveal(el) : null));
    const sDds = ddRefs.current.map((el) => (el ? attachTextReveal(el) : null));

    const seasonEnterIO = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const active = entry.isIntersecting;
          sLine0?.setActive(active, 0);
          sLine1?.setActive(active, 130);
          sDot?.setActive(active, 240);
          sRule?.setActive(active, 260);
          sIntro?.setActive(active, 350);
          sPlate?.setActive(active, 260);
          sF1?.setActive(active, 430);
          sYr?.setActive(active, 490);
          for (let r = 0; r < 3; r += 1) {
            sDts[r]?.setActive(active, 430 + r * 110);
            sDds[r]?.setActive(active, 430 + r * 110 + 70);
          }
        }
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    seasonEnterIO.observe(section);

    const stageResizeObserver = new ResizeObserver(() => {
      fitStage();
      bakeDots();
    });
    stageResizeObserver.observe(section);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("blur", onBlur);
      globeTween.stop();
      gridTween.stop();
      pingTween.stop();
      dotsClock.stop();
      activeLapTween?.stop();
      activeCoolTween?.stop();
      seasonIO.disconnect();
      lapIO.disconnect();
      seasonEnterIO.disconnect();
      stageResizeObserver.disconnect();
      sLine0?.destroy();
      sLine1?.destroy();
      sDot?.destroy();
      sRule?.destroy();
      sIntro?.destroy();
      sPlate?.destroy();
      sF1?.destroy();
      sYr?.destroy();
      sDts.forEach((c) => c?.destroy());
      sDds.forEach((c) => c?.destroy());
    };
  }, []);

  return (
    <section ref={sectionRef} data-season aria-label="The season so far">
      <div className="season-stage-frame" ref={stageFrameRef} aria-hidden="true">
        <div className="season-stage" ref={stageRef}>
          <div className="season-map-box">
            <canvas className="season-dots-canvas" ref={dotsCanvasRef} aria-hidden="true" />
            <svg
              className="season-map-svg"
              ref={mapSvgRef}
              viewBox="0 0 2560 1440"
              overflow="visible"
              aria-hidden="true"
            />
          </div>
          <canvas className="season-trace-canvas" ref={traceCanvasRef} aria-hidden="true" />
        </div>
      </div>

      <ChequeredDissolve carry="light" zIndex={10} />

      <div className="season-copy-col">
        <div>
          <h2 className="season-heading">
            <span
              className="season-heading-line"
              ref={line0Ref}
              data-text-reveal="words"
              data-stagger="110"
              data-config="REVEAL"
              data-mode="forward"
            >
              the season
            </span>
            <span className="season-heading-line">
              <span
                ref={line1Ref}
                data-text-reveal="words"
                data-stagger="110"
                data-config="REVEAL"
                data-mode="forward"
              >
                so far
              </span>
              <span className="season-heading-dot" ref={dotRef} aria-hidden="true">.</span>
            </span>
          </h2>
          <div className="season-rule" ref={ruleRef} aria-hidden="true" />
          <p
            className="season-intro"
            ref={introRef}
            data-text-reveal="words"
            data-stagger="34"
            data-config="COPY_SEASON"
            data-gap="0.22"
            data-mode="forward"
          >
            Every race is a step forward. Here&apos;s how the season is shaping up.
          </p>
        </div>

        <Link
          href="/season"
          className="season-plate"
          ref={plateRef}
          aria-label="Inspect full 2026 championship telemetry"
        >
          <svg className="season-plate-svg" viewBox="0 0 277 78" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0.5 0.5H276.5V69L268 77.5H0.5Z" fill="var(--surface-black)" stroke="var(--accent)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            <line x1="83" y1="0" x2="83" y2="78" stroke="var(--accent)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          </svg>
          <div className="season-plate-badge">
            <svg className="season-globe-svg" viewBox="0 0 37 23" aria-hidden="true">
              <ellipse cx="18.5" cy="11.5" rx="18" ry="11" fill="none" stroke="var(--accent)" strokeWidth="1" />
              <line x1="0.5" y1="11.5" x2="36.5" y2="11.5" stroke="var(--accent)" strokeWidth="1" />
              <ellipse ref={globeMeridianRef} cx="18.5" cy="11.5" rx="18" ry="11" fill="none" stroke="var(--accent)" strokeWidth="1" />
            </svg>
            <div className="season-badge-text">
              <span className="season-badge-f1" ref={f1Ref} data-text-reveal="letters" data-stagger="22" data-config="TYPE" data-mode="forward">F1</span>
              <span className="season-badge-yr" ref={yrRef} data-text-reveal="letters" data-stagger="22" data-config="TYPE" data-gap="0.3" data-mode="forward">/ 2026</span>
            </div>
          </div>
          <dl className="season-plate-stats">
            <div className="season-stat-row">
              <dt ref={(el) => { dtRefs.current[0] = el; }} data-text-reveal="letters" data-stagger="22" data-config="TYPE" data-mode="forward">P1</dt>
              <dd ref={(el) => { ddRefs.current[0] = el; }} data-text-reveal="letters" data-stagger="22" data-config="TYPE" data-gap="0.3" data-mode="forward">in the championship</dd>
            </div>
            <div className="season-stat-row">
              <dt ref={(el) => { dtRefs.current[1] = el; }} data-text-reveal="letters" data-stagger="22" data-config="TYPE" data-mode="forward">6</dt>
              <dd ref={(el) => { ddRefs.current[1] = el; }} data-text-reveal="letters" data-stagger="22" data-config="TYPE" data-gap="0.3" data-mode="forward">wins</dd>
            </div>
            <div className="season-stat-row">
              <dt ref={(el) => { dtRefs.current[2] = el; }} data-text-reveal="letters" data-stagger="22" data-config="TYPE" data-mode="forward">9</dt>
              <dd ref={(el) => { ddRefs.current[2] = el; }} data-text-reveal="letters" data-stagger="22" data-config="TYPE" data-gap="0.3" data-mode="forward">podiums.</dd>
            </div>
          </dl>
        </Link>
      </div>
    </section>
  );
}
