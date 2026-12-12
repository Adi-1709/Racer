"use client";

import { isReducedMotion, subscribe } from "./motion";

function readCssToken(token: string): string {
  const probe = document.createElement("span");
  probe.style.cssText = `position:absolute;visibility:hidden;color:var(${token})`;
  document.body.appendChild(probe);
  const resolved = getComputedStyle(probe).color;
  probe.remove();
  return resolved;
}

export function attachContourCanvas(
  canvas: HTMLCanvasElement,
  colorToken: string,
): () => void {
  const LINE_SCALE = 3.8;
  const LINE_COUNT = 2.5;
  const WAVE_AMOUNT = 0.37;
  const WAVE_SPEED = 1.66;
  const LINE_OPACITY = 0.85;
  const CELLS = 76;

  const field = (x: number, y: number, t: number) => {
    let f = Math.sin(x * 1.0 + t * 0.6) * 0.5;
    f += Math.sin(y * 0.85 - t * 0.45) * 0.45;
    f += Math.sin((x + y) * 0.65 + t * 0.35) * 0.35;
    f += Math.sin((x - y) * 0.95 - t * 0.55) * 0.25;
    return f * 0.5 + 0.5;
  };

  const context = canvas.getContext("2d");
  const colour = readCssToken(colorToken);
  let start: number | null = null;
  let inView = false;
  let cooldown = 10;
  let drawnOnce = false;
  let valuesBuf = new Float32Array(0);

  const draw = (now: number) => {
    if (!context) return;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    const cw = Math.round(width * ratio);
    const ch = Math.round(height * ratio);
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, height);

    if (start === null) start = now;
    const t = ((now - start) / 1000) * WAVE_SPEED;

    const cols = width >= height ? CELLS : Math.max(8, Math.round((CELLS * width) / height));
    const rows = Math.max(8, Math.round((cols * height) / width));
    const needed = (cols + 1) * (rows + 1);
    if (valuesBuf.length < needed) {
      valuesBuf = new Float32Array(needed);
    }

    const stepX = width / cols;
    const stepY = height / rows;
    const aspect = width / height;
    const stride = cols + 1;

    for (let j = 0; j <= rows; j += 1) {
      const ny = ((j / rows) * 2 - 1) * LINE_SCALE;
      const sinNy = Math.sin(ny * 0.8 + t * 0.7) * WAVE_AMOUNT;
      const rowOffset = j * stride;
      for (let i = 0; i <= cols; i += 1) {
        const nx = ((i / cols) * 2 - 1) * aspect * LINE_SCALE;
        const qx = nx + sinNy;
        const qy = ny + Math.cos(nx * 0.7 - t * 0.6) * WAVE_AMOUNT;
        valuesBuf[rowOffset + i] = field(qx, qy, t) * LINE_COUNT;
      }
    }

    context.strokeStyle = colour;
    context.lineWidth = 1;
    context.globalAlpha = LINE_OPACITY;
    context.beginPath();

    for (let level = 0.5; level < LINE_COUNT; level += 1) {
      for (let j = 0; j < rows; j += 1) {
        const y0 = j * stepY;
        const rowA = j * stride;
        const rowB = (j + 1) * stride;
        for (let i = 0; i < cols; i += 1) {
          const a = valuesBuf[rowA + i];
          const b = valuesBuf[rowA + i + 1];
          const c = valuesBuf[rowB + i + 1];
          const d = valuesBuf[rowB + i];
          const index =
            (a > level ? 8 : 0) |
            (b > level ? 4 : 0) |
            (c > level ? 2 : 0) |
            (d > level ? 1 : 0);
          if (index === 0 || index === 15) continue;

          const x0 = i * stepX;
          const seg = (x1: number, y1: number, x2: number, y2: number) => {
            context.moveTo(x1, y1);
            context.lineTo(x2, y2);
          };

          const topX = x0 + stepX * ((level - a) / (b - a));
          const rightY = y0 + stepY * ((level - b) / (c - b));
          const bottomX = x0 + stepX * ((level - d) / (c - d));
          const leftY = y0 + stepY * ((level - a) / (d - a));

          switch (index) {
            case 1:
            case 14:
              seg(x0, leftY, bottomX, y0 + stepY);
              break;
            case 2:
            case 13:
              seg(bottomX, y0 + stepY, x0 + stepX, rightY);
              break;
            case 3:
            case 12:
              seg(x0, leftY, x0 + stepX, rightY);
              break;
            case 4:
            case 11:
              seg(topX, y0, x0 + stepX, rightY);
              break;
            case 6:
            case 9:
              seg(topX, y0, bottomX, y0 + stepY);
              break;
            case 7:
            case 8:
              seg(x0, leftY, topX, y0);
              break;
            case 5:
              seg(x0, leftY, topX, y0);
              seg(bottomX, y0 + stepY, x0 + stepX, rightY);
              break;
            case 10:
              seg(x0, leftY, bottomX, y0 + stepY);
              seg(topX, y0, x0 + stepX, rightY);
              break;
          }
        }
      }
    }
    context.stroke();
    context.globalAlpha = 1;
    drawnOnce = true;
  };

  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      inView = entry.isIntersecting;
      if (inView) cooldown = 10;
    }
  });
  io.observe(canvas);

  const ro = new ResizeObserver(() => draw(performance.now()));
  ro.observe(canvas);
  draw(performance.now());

  const unsub = subscribe(
    (time) => {
      if (document.visibilityState !== "visible") return;
      if (isReducedMotion() && drawnOnce) return;
      if (!inView) {
        if (cooldown <= 0) return;
        cooldown -= 1;
      }
      draw(time);
    },
    () => 14,
  );

  return () => {
    io.disconnect();
    ro.disconnect();
    unsub();
  };
}
