"use client";

import React, { useEffect, useRef } from "react";
import { resetSmoothScrollPosition, subscribe } from "@/lib/motion";
import { HeroSection } from "./HeroSection";
import { SeasonSection } from "./SeasonSection";
import { TimelineSection } from "./TimelineSection";
import { PaddockSection } from "./PaddockSection";
import { FooterSection } from "./FooterSection";

const RECEDE_SCALE = 0.9;
const RECEDE_SHADE = 0.55;

export function HomePageClient() {
  const stackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    resetSmoothScrollPosition();

    const stack = stackRef.current;
    const phone = window.matchMedia("(max-width: 639px)");
    const layers = stack
      ? Array.from(stack.children).filter((c): c is HTMLElement => c.classList.contains("stack-layer"))
      : [];
    const pinned: { inner: HTMLElement; shade: HTMLElement; next: HTMLElement; prevP: number }[] = [];

    for (let i = 0; i < layers.length - 1; i += 1) {
      const inner = layers[i].querySelector(".stack-inner") as HTMLElement | null;
      const shade = layers[i].querySelector(".stack-shade") as HTMLElement | null;
      const next = layers[i + 1];
      if (inner && shade && next) pinned.push({ inner, shade, next, prevP: -1 });
    }

    const applyRecede = (force = false) => {
      const view = window.innerHeight || 1;
      const shrink = phone.matches ? 0 : 1 - RECEDE_SCALE;

      // Batch all geometry reads first before mutating DOM styles
      const progresses: number[] = new Array(pinned.length);
      for (let i = 0; i < pinned.length; i += 1) {
        progresses[i] = Math.min(1, Math.max(0, 1 - pinned[i].next.getBoundingClientRect().top / view));
      }

      for (let i = 0; i < pinned.length; i += 1) {
        const item = pinned[i];
        const p = progresses[i];
        if (!force && Math.abs(p - item.prevP) < 0.0002) continue;
        item.prevP = p;

        const { inner, shade } = item;
        inner.style.transform = p > 0 && shrink > 0 ? `scale3d(${1 - shrink * p}, ${1 - shrink * p}, 1)` : "";
        inner.style.willChange = p > 0 && shrink > 0 ? "transform" : "";
        shade.style.opacity = `${RECEDE_SHADE * p}`;
        inner.style.visibility = p >= 1 ? "hidden" : "visible";
      }
    };

    applyRecede(true);
    // Sync sticky-stack cleanly in the same rAF frame right after global Lenis (-10)
    const unsubStack = subscribe(() => applyRecede(false), () => 0, -4);
    const onResize = () => applyRecede(true);
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      window.removeEventListener("resize", onResize);
      unsubStack();
    };
  }, []);

  return (
    <main>
      <div className="sticky-stack" ref={stackRef}>
        <div className="stack-layer stack-layer--pinned" style={{ zIndex: 0 }}>
          <div className="stack-inner">
            <HeroSection />
          </div>
          <div className="stack-shade" aria-hidden="true" />
        </div>

        <div className="stack-layer stack-layer--pinned" style={{ zIndex: 10 }}>
          <div className="stack-inner">
            <SeasonSection />
          </div>
          <div className="stack-shade" aria-hidden="true" />
        </div>

        <div className="stack-layer stack-layer--last">
          <TimelineSection />
        </div>
      </div>

      <PaddockSection />
      <FooterSection />
    </main>
  );
}
