"use client";

import type Lenis from "lenis";

export interface SpringConfig {
  tension: number;
  friction: number;
  duration?: number;
  easing?: (t: number) => number;
}

export const SPRING_CONFIGS = {
  REVEAL: { tension: 90, friction: 26 },
  ROW: { tension: 170, friction: 24 },
  ITEM: { tension: 170, friction: 24 },
  SHEET: { tension: 190, friction: 26 },
  FIGURE: { tension: 200, friction: 24 },
  TYPE: { tension: 210, friction: 24 },
  YEAR: { tension: 190, friction: 24 },
  COPY: { tension: 110, friction: 26 },
  COPY_SEASON: { tension: 150, friction: 24 },
  NAME: { tension: 190, friction: 24 },
  VEIL: { tension: 70, friction: 24 },
  CLEAR: { tension: 140, friction: 26 },
  LABEL: { tension: 110, friction: 26 },
  PROGRESS_WAITING: { tension: 10, friction: 30 },
  PROGRESS_READY: { tension: 170, friction: 26 },
  YEAR_SETTLE: { tension: 32, friction: 26 },
  TRIGGER: { tension: 140, friction: 30 },
} as const satisfies Record<string, SpringConfig>;

export const EASINGS = {
  linear: (t: number) => t,
  easeInOutSine: (t: number) => -(Math.cos(Math.PI * t) - 1) / 2,
  easeOutCubic: (t: number) => 1 - Math.pow(1 - t, 3),
  easeOutQuad: (t: number) => 1 - (1 - t) * (1 - t),
} as const;

export function isReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

interface TickerEntry {
  callback: (time: number) => void;
  getFramerate: () => number;
  priority: number;
  last: number;
}

const tickerSubscribers = new Set<TickerEntry>();
let sortedEntries: TickerEntry[] | null = null;
let tickerRafId = 0;

function tickLoop(time: number): void {
  if (!sortedEntries) {
    sortedEntries = [...tickerSubscribers].sort((a, b) => a.priority - b.priority);
  }
  const snapshot = sortedEntries;
  for (let i = 0; i < snapshot.length; i += 1) {
    const entry = snapshot[i];
    if (!tickerSubscribers.has(entry)) continue;
    const interval = entry.getFramerate();
    if (time - entry.last > interval) {
      entry.last = time;
      entry.callback(time);
    }
  }
  if (tickerSubscribers.size > 0) {
    tickerRafId = requestAnimationFrame(tickLoop);
  } else {
    tickerRafId = 0;
  }
}

export function subscribe(
  callback: (time: number) => void,
  getFramerate: () => number = () => 0,
  priority = 0,
): () => void {
  const entry: TickerEntry = { callback, getFramerate, priority, last: -Infinity };
  tickerSubscribers.add(entry);
  sortedEntries = null;
  if (!tickerRafId && typeof requestAnimationFrame !== "undefined") {
    tickerRafId = requestAnimationFrame(tickLoop);
  }
  return () => {
    tickerSubscribers.delete(entry);
    sortedEntries = null;
    if (tickerSubscribers.size === 0 && tickerRafId && typeof cancelAnimationFrame !== "undefined") {
      cancelAnimationFrame(tickerRafId);
      tickerRafId = 0;
    }
  };
}

// ==================== GLOBAL LENIS SMOOTH SCROLL ====================
let globalLenis: Lenis | null = null;
let globalLenisUnsub: (() => void) | null = null;
let lenisInitStarted = false;
let scrollLockCount = 0;

export function initGlobalSmoothScroll(): void {
  if (typeof window === "undefined" || isReducedMotion() || globalLenis || lenisInitStarted) {
    return;
  }
  lenisInitStarted = true;
  void import("lenis")
    .then(({ default: LenisCtor }) => {
      if (!lenisInitStarted || globalLenis) return;
      globalLenis = new LenisCtor({
        smoothWheel: true,
        lerp: 0.095,
        wheelMultiplier: 1,
        touchMultiplier: 1.5,
      });
      globalLenisUnsub = subscribe((time) => {
        globalLenis?.raf(time);
      }, () => 0, -10);
    })
    .catch(() => {
      lenisInitStarted = false;
    });
}

export function destroyGlobalSmoothScroll(): void {
  lenisInitStarted = false;
  globalLenisUnsub?.();
  globalLenisUnsub = null;
  globalLenis?.destroy();
  globalLenis = null;
}

export function resetSmoothScrollPosition(): void {
  if (globalLenis) {
    globalLenis.scrollTo(0, { immediate: true, force: true });
  } else if (typeof window !== "undefined") {
    window.scrollTo(0, 0);
  }
}

export function setSmoothScrollLocked(locked: boolean): void {
  if (typeof document === "undefined") return;
  if (locked) {
    scrollLockCount += 1;
    if (scrollLockCount === 1) {
      globalLenis?.stop();
      document.documentElement.style.overflow = "hidden";
    }
  } else {
    scrollLockCount = Math.max(0, scrollLockCount - 1);
    if (scrollLockCount === 0) {
      document.documentElement.style.overflow = "";
      globalLenis?.start();
    }
  }
}

export function getLenis(): Lenis | null {
  return globalLenis;
}

// ==================== BATCHED SCROLL TRIGGERS (READ THEN WRITE) ====================
interface BatchedTriggerJob {
  measure: () => void;
  commit: () => void;
  isActive: () => boolean;
}

const triggerJobs = new Set<BatchedTriggerJob>();
let unsubBatchLoop: (() => void) | null = null;
let batchLastScrollY = -1;
let batchIdleFrames = 0;

function flushTriggerBatch(): void {
  const sy = window.scrollY;
  const scrolled = Math.abs(sy - batchLastScrollY) > 0.05;
  if (scrolled) {
    batchLastScrollY = sy;
    batchIdleFrames = 8;
  } else if (batchIdleFrames > 0) {
    batchIdleFrames -= 1;
  }

  const activeJobs: BatchedTriggerJob[] = [];
  for (const job of triggerJobs) {
    if (job.isActive()) activeJobs.push(job);
  }
  if (activeJobs.length === 0) return;

  // Phase 1: ALL DOM geometry reads together
  for (let i = 0; i < activeJobs.length; i += 1) {
    activeJobs[i].measure();
  }
  // Phase 2: ALL style / canvas commits together (zero interleaved reflows!)
  for (let i = 0; i < activeJobs.length; i += 1) {
    activeJobs[i].commit();
  }
}

function registerTriggerJob(job: BatchedTriggerJob): () => void {
  triggerJobs.add(job);
  if (!unsubBatchLoop) {
    unsubBatchLoop = subscribe(flushTriggerBatch, () => 0, -5);
  }
  return () => {
    triggerJobs.delete(job);
    if (triggerJobs.size === 0 && unsubBatchLoop) {
      unsubBatchLoop();
      unsubBatchLoop = null;
    }
  };
}

// ==================== SPRING SOLVER ====================
export interface SpringController {
  to: (
    nextTarget: number,
    opts?: {
      config?: SpringConfig;
      delay?: number;
      immediate?: boolean;
      onRest?: () => void;
    },
  ) => void;
  setImmediate: (val: number) => void;
  stop: () => void;
  getValue: () => number;
  isRunning: () => boolean;
}

export function createSpring({
  from = 0,
  config = SPRING_CONFIGS.REVEAL,
  precision = 0.01,
  onUpdate,
  onRest,
}: {
  from?: number;
  config?: SpringConfig;
  precision?: number;
  onUpdate: (v: number) => void;
  onRest?: () => void;
}): SpringController {
  let value = from;
  let velocity = 0;
  let target = from;
  let currentConfig: SpringConfig = config;
  let unsub: (() => void) | null = null;
  let lastTime = 0;
  let delayUntil = 0;
  let tweenStart = 0;
  let tweenFrom = from;
  let restCallback: (() => void) | null = onRest ?? null;

  const stop = () => {
    if (unsub) {
      unsub();
      unsub = null;
    }
  };

  const finish = () => {
    value = target;
    velocity = 0;
    stop();
    onUpdate(value);
    const cb = restCallback;
    if (cb) cb();
  };

  const stepFrame = () => {
    const now = performance.now();
    if (delayUntil > 0) {
      if (now < delayUntil) return;
      lastTime = now;
      tweenStart = now;
      tweenFrom = value;
      delayUntil = 0;
    }

    if (currentConfig && typeof currentConfig.duration === "number") {
      const dur = Math.max(0, currentConfig.duration);
      if (dur <= 1) {
        finish();
        return;
      }
      const u = Math.min(1, (now - tweenStart) / dur);
      const ease = currentConfig.easing || EASINGS.linear;
      value = tweenFrom + (target - tweenFrom) * ease(u);
      onUpdate(value);
      if (u >= 1) finish();
      return;
    }

    const dtMs = Math.min(64, Math.max(0, now - lastTime));
    lastTime = now;
    const tension = currentConfig.tension;
    const friction = currentConfig.friction;

    const whole = Math.floor(dtMs);
    const rem = dtMs - whole;
    const step = (ms: number) => {
      const dt = ms * 0.001;
      const force = -tension * (value - target);
      const damping = -friction * velocity;
      velocity += (force + damping) * dt;
      value += velocity * dt;
    };
    for (let i = 0; i < whole; i += 1) step(1);
    if (rem > 0) step(rem);

    if (Math.abs(velocity) < 0.01 && Math.abs(target - value) < precision) {
      finish();
    } else {
      onUpdate(value);
    }
  };

  const to: SpringController["to"] = (nextTarget, opts = {}) => {
    target = nextTarget;
    if (opts.config) currentConfig = opts.config;
    if ("onRest" in opts) restCallback = opts.onRest ?? null;
    if (opts.immediate || (currentConfig && currentConfig.duration === 1)) {
      finish();
      return;
    }
    const now = performance.now();
    const delay = opts.delay || 0;
    delayUntil = delay > 0 ? now + delay : 0;
    lastTime = now;
    tweenStart = now;
    tweenFrom = value;
    if (!unsub) {
      unsub = subscribe(stepFrame, () => 0, 2);
    }
  };

  const setImmediate = (val: number) => {
    stop();
    value = val;
    target = val;
    velocity = 0;
    delayUntil = 0;
    onUpdate(value);
  };

  return {
    to,
    setImmediate,
    stop,
    getValue: () => value,
    isRunning: () => unsub !== null,
  };
}

export function createTween({
  duration,
  easing = EASINGS.linear,
  loop = false,
  onUpdate,
  onComplete,
}: {
  duration: number;
  easing?: (t: number) => number;
  loop?: boolean;
  onUpdate: (eased: number, elapsed: number) => void;
  onComplete?: () => void;
}) {
  let start: number | null = null;
  let paused = false;
  let pausedElapsed = 0;
  let unsub: (() => void) | null = null;

  const stop = () => {
    if (unsub) {
      unsub();
      unsub = null;
    }
    start = null;
    pausedElapsed = 0;
  };

  const tick = (now: number) => {
    if (paused) return;
    if (typeof document !== "undefined" && document.visibilityState !== "visible") return;
    if (start === null) start = now - pausedElapsed;
    const elapsed = now - start;
    if (loop) {
      const u = (elapsed % duration) / duration;
      onUpdate(easing(u), elapsed);
    } else {
      const u = Math.min(1, elapsed / duration);
      onUpdate(easing(u), elapsed);
      if (u >= 1) {
        stop();
        onComplete?.();
      }
    }
  };

  const startLoop = () => {
    paused = false;
    if (!unsub) {
      start = null;
      unsub = subscribe(tick, () => 0, 1);
    }
  };

  const pause = () => {
    if (!paused && start !== null) {
      pausedElapsed = performance.now() - start;
    }
    paused = true;
    if (unsub) {
      unsub();
      unsub = null;
    }
  };

  return { start: startLoop, pause, stop };
}

export interface TextRevealController {
  setActive: (nextActive: boolean, baseDelay?: number) => void;
  unitsCount: number;
  destroy: () => void;
}

export function attachTextReveal(el: HTMLElement): TextRevealController {
  const existing = el.dataset.rawText;
  const raw = existing ?? el.textContent?.trim() ?? "";
  if (!existing) el.dataset.rawText = raw;

  const kind = el.dataset.textReveal || "words";
  const stagger = Number(el.dataset.stagger || 0);
  const configKey = (el.dataset.config || "REVEAL") as keyof typeof SPRING_CONFIGS;
  const springConfig = SPRING_CONFIGS[configKey] || SPRING_CONFIGS.REVEAL;
  const mode = el.dataset.mode || "once";
  const gap = el.dataset.gap || "0.3";
  const fromY = kind === "letters" ? 0.3 : 0.35;

  el.textContent = "";
  const sr = document.createElement("span");
  sr.className = "sr-only";
  sr.textContent = raw;
  el.appendChild(sr);

  const container = document.createElement("span");
  container.className = "reveal-flex";
  container.setAttribute("aria-hidden", "true");
  container.style.setProperty("--reveal-gap", `${gap}em`);
  container.style.justifyContent = "inherit";
  container.style.textAlign = "inherit";
  if (getComputedStyle(el).whiteSpace === "nowrap") {
    container.style.flexWrap = "nowrap";
  }

  const units: HTMLSpanElement[] = [];
  const words = raw.split(/\s+/).filter(Boolean);
  if (kind === "words") {
    for (const word of words) {
      const span = document.createElement("span");
      span.className = "reveal-unit";
      span.textContent = word;
      span.style.opacity = "0";
      span.style.transform = `translate3d(0, ${fromY}em, 0)`;
      container.appendChild(span);
      units.push(span);
    }
  } else {
    for (const word of words) {
      const group = document.createElement("span");
      group.className = "reveal-word-group";
      for (const ch of [...word]) {
        const span = document.createElement("span");
        span.className = "reveal-unit";
        span.textContent = ch;
        span.style.opacity = "0";
        span.style.transform = `translate3d(0, ${fromY}em, 0)`;
        group.appendChild(span);
        units.push(span);
      }
      container.appendChild(group);
    }
  }
  el.appendChild(container);

  const unitSprings = units.map((span) =>
    createSpring({
      from: 0,
      config: springConfig,
      precision: 0.001,
      onUpdate: (v) => {
        span.style.opacity = `${Math.max(0, Math.min(1, v))}`;
        span.style.transform = `translate3d(0, ${((1 - v) * fromY).toFixed(4)}em, 0)`;
      },
    }),
  );

  let played = false;
  let active = false;
  let scrolledDown = false;

  const trackScroll = () => {
    if (el.getBoundingClientRect().top <= 0) scrolledDown = true;
  };
  if (mode === "forward") {
    window.addEventListener("scroll", trackScroll, { passive: true });
  }

  const setActive = (nextActive: boolean, baseDelay = 0) => {
    let targetActive = nextActive;
    if (mode === "once" && played) return;
    if (mode === "forward") {
      if (el.getBoundingClientRect().top <= 0) scrolledDown = true;
      if (!targetActive && scrolledDown) targetActive = true;
    }
    if (targetActive === active) return;
    active = targetActive;
    if (active) played = true;
    const immediate = isReducedMotion();
    for (let i = 0; i < unitSprings.length; i += 1) {
      unitSprings[i].to(active ? 1 : 0, {
        delay: active ? baseDelay + i * stagger : 0,
        immediate,
      });
    }
  };

  const destroy = () => {
    for (const s of unitSprings) s.stop();
    if (mode === "forward") {
      window.removeEventListener("scroll", trackScroll);
    }
    el.textContent = raw;
  };

  return { setActive, unitsCount: units.length, destroy };
}

export function createRevealController(
  el: HTMLElement,
  {
    fromY = "0.75rem",
    fromScaleX = null,
    config = SPRING_CONFIGS.REVEAL,
    mode = "forward",
  }: {
    fromY?: string | null;
    fromScaleX?: number | null;
    config?: SpringConfig;
    mode?: "once" | "forward" | "always";
  } = {},
) {
  let played = false;
  let active = false;
  let scrolledDown = false;
  const numericFromY = fromY ? parseFloat(fromY) : 0;
  const unitY = fromY ? fromY.replace(/^[-\d.]+/, "") : "rem";

  const apply = (v: number) => {
    const clamped = Math.max(0, Math.min(1, v));
    el.style.opacity = `${clamped}`;
    if (fromScaleX !== null) {
      el.style.transform = `scaleX(${fromScaleX + (1 - fromScaleX) * clamped}) translateZ(0)`;
    } else if (fromY) {
      el.style.transform = `translate3d(0, ${((1 - clamped) * numericFromY).toFixed(4)}${unitY}, 0)`;
    }
  };
  apply(0);

  const trackScroll = () => {
    if (el.getBoundingClientRect().top <= 0) scrolledDown = true;
  };
  if (mode === "forward") {
    window.addEventListener("scroll", trackScroll, { passive: true });
  }

  const spring = createSpring({
    from: 0,
    config,
    precision: 0.001,
    onUpdate: apply,
  });

  const setActive = (nextActive: boolean, delay = 0) => {
    let targetActive = nextActive;
    if (mode === "once" && played) return;
    if (mode === "forward") {
      if (el.getBoundingClientRect().top <= 0) scrolledDown = true;
      if (!targetActive && scrolledDown) targetActive = true;
    }
    if (targetActive === active) return;
    active = targetActive;
    if (active) played = true;
    spring.to(active ? 1 : 0, { delay: active ? delay : 0, immediate: isReducedMotion() });
  };

  const destroy = () => {
    spring.stop();
    if (mode === "forward") {
      window.removeEventListener("scroll", trackScroll);
    }
  };

  return { setActive, spring, destroy };
}

type EdgePose =
  | "top_top"
  | "center_top"
  | "bottom_top"
  | "top_bottom"
  | "center_bottom"
  | "bottom_bottom"
  | "top_center"
  | "center_center"
  | "bottom_center";

interface ParsedVal {
  type: "number" | "fn" | "unit";
  num: number;
  fn?: string;
  unit?: string;
}

const parseValUnit = (val: string | number): ParsedVal => {
  if (typeof val === "number") return { type: "number", num: val };
  const fnMatch = /^([a-zA-Z]+)\(([-\d.]+)([a-zA-Z%]*)\)$/.exec(val);
  if (fnMatch) return { type: "fn", fn: fnMatch[1], num: Number(fnMatch[2]), unit: fnMatch[3] };
  const unitMatch = /^([-\d.]+)([a-zA-Z%]*)$/.exec(val);
  if (unitMatch) return { type: "unit", num: Number(unitMatch[1]), unit: unitMatch[2] };
  return { type: "number", num: 0 };
};

const interpolateValue = (a: ParsedVal, b: ParsedVal, p: number): string | number => {
  const v = a.num + (b.num - a.num) * p;
  if (a.type === "number") return v;
  if (a.type === "fn") return `${a.fn}(${v.toFixed(4)}${a.unit ?? ""})`;
  return `${v.toFixed(4)}${a.unit ?? ""}`;
};

export function createScrollTrigger({
  element,
  start = "top_bottom",
  end = "bottom_top",
  scrub = true,
  from = 0,
  to = 1,
  smoothConfig = SPRING_CONFIGS.TRIGGER,
  onValue,
  onProgress,
  onToggle,
}: {
  element: HTMLElement;
  start?: EdgePose;
  end?: EdgePose;
  scrub?: boolean;
  from?: string | number;
  to?: string | number;
  smoothConfig?: SpringConfig;
  onValue?: (val: string | number, progress: number) => void;
  onProgress?: (smoothed: number, raw: number) => void;
  onToggle?: (hit: boolean) => void;
}) {
  const parsedFrom = parseValUnit(from);
  const parsedTo = parseValUnit(to);
  let inView = false;
  let cooldown = 10;
  let lastToggled: boolean | null = null;
  let rawProgress = 0;
  let measuredProgress = 0;
  let lastCommittedProgress = -1;
  let dirty = true;

  const interpSpring = createSpring({
    from: 0,
    config: smoothConfig,
    precision: 0.001,
    onUpdate: (v) => {
      onProgress?.(v, rawProgress);
    },
  });

  const measure = () => {
    const bb = element.getBoundingClientRect();
    const vh = window.innerHeight || 1;
    const poses: Record<EdgePose, number> = {
      top_top: bb.top,
      center_top: bb.top + bb.height / 2,
      bottom_top: bb.bottom,
      top_bottom: bb.top - vh,
      center_bottom: bb.top + bb.height / 2 - vh,
      bottom_bottom: bb.bottom - vh,
      top_center: bb.top - vh / 2,
      center_center: bb.top + bb.height / 2 - vh / 2,
      bottom_center: bb.bottom - vh / 2,
    };
    const scrollStart = poses[start];
    const scrollEnd = poses[end];
    const length = Math.abs(scrollStart - scrollEnd) || 1;
    measuredProgress = Math.min(Math.max(0, 1 - (scrollStart + length) / length), 1);
  };

  const commit = () => {
    if (!dirty && Math.abs(measuredProgress - lastCommittedProgress) < 0.0002) {
      return;
    }
    dirty = false;
    lastCommittedProgress = measuredProgress;
    rawProgress = measuredProgress;

    if (scrub) {
      onValue?.(interpolateValue(parsedFrom, parsedTo, measuredProgress), measuredProgress);
    } else {
      const hit = measuredProgress >= 1;
      if (hit !== lastToggled) {
        lastToggled = hit;
        onToggle?.(hit);
      }
    }
    interpSpring.to(measuredProgress, { immediate: isReducedMotion() });
  };

  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      inView = entry.isIntersecting;
      if (inView) {
        cooldown = 10;
        dirty = true;
      }
    }
  });
  io.observe(element);

  // Initial compute
  measure();
  commit();

  const unsubJob = registerTriggerJob({
    isActive: () => {
      if (inView) return true;
      if (cooldown > 0) {
        cooldown -= 1;
        return true;
      }
      return false;
    },
    measure,
    commit,
  });

  const onResize = () => {
    dirty = true;
    measure();
    commit();
  };
  window.addEventListener("resize", onResize, { passive: true });

  return {
    compute: () => {
      dirty = true;
      measure();
      commit();
    },
    destroy: () => {
      io.disconnect();
      unsubJob();
      interpSpring.stop();
      window.removeEventListener("resize", onResize);
    },
  };
}

export function observeInView(
  element: Element,
  rootMargin: string,
  callback: () => void,
): () => void {
  let fired = false;
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting && !fired) {
          fired = true;
          io.disconnect();
          callback();
        }
      }
    },
    { rootMargin },
  );
  io.observe(element);
  return () => io.disconnect();
}
