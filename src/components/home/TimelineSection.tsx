"use client";

import React, { useEffect, useRef } from "react";
import { assetUrl, reportAssetFailure } from "@/lib/assets";
import { TIMELINE_ENTRIES } from "@/lib/site-data";
import {
  attachTextReveal,
  createRevealController,
  createScrollTrigger,
  createSpring,
  isReducedMotion,
  observeInView,
  SPRING_CONFIGS,
} from "@/lib/motion";
import { ChequeredDissolve } from "./ChequeredDissolve";

const px = (value: number) => `${((value / 1440) * 100).toFixed(4)}cqw`;
const ROW_HEIGHT = { side: 217, centre: 462 } as const;
const PARALLAX = { plate: { side: 60, centre: 20 }, copy: 110 } as const;
const TOP_PAD = 169;
const MARK_RISE = 50;
const RAIL_SOLID = 98;
const RAIL_GAP = 4;
const RAIL_DASH = 6;
const YEAR_RESTING = 0.4;
const YEAR_HOLD = 2200;

const PLATE_OUTLINE =
  "M13.6168 0.497469H697.378C700.858 0.497469 704.195 1.38786 706.655 2.97277C709.115 4.55769 710.498 6.70729 710.498 8.94869V411.208C710.498 413.449 709.115 415.599 706.655 417.183C704.195 418.768 700.858 419.659 697.378 419.659H460.249C454.073 419.659 447.976 420.555 442.411 422.281C436.847 424.008 431.958 426.519 428.107 429.63L399.246 452.95C395.559 455.928 390.878 458.333 385.55 459.986C380.223 461.639 374.385 462.497 368.472 462.497H13.6168C10.1373 462.497 6.80038 461.607 4.34003 460.022C1.87968 458.437 0.497469 456.288 0.497469 454.046V8.94869C0.497469 6.70729 1.87968 4.55769 4.34003 2.97277C6.80038 1.38786 10.1373 0.497469 13.6168 0.497469Z";

export function TimelineSection() {
  const rowsRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const line0Ref = useRef<HTMLSpanElement>(null);
  const line1Ref = useRef<HTMLSpanElement>(null);
  const dotRef = useRef<HTMLSpanElement>(null);

  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const plateLayerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mediaRefs = useRef<(HTMLDivElement | null)[]>([]);
  const copyLayerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const copyPRefs = useRef<(HTMLParagraphElement | null)[]>([]);
  const yearRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const rowsEl = rowsRef.current;
    const railEl = railRef.current;
    const headingEl = headingRef.current;
    if (!rowsEl || !railEl || !headingEl) return;

    const reduced = isReducedMotion();
    const cleanups: (() => void)[] = [];

    const tLine0 = line0Ref.current ? attachTextReveal(line0Ref.current) : null;
    const tLine1 = line1Ref.current ? attachTextReveal(line1Ref.current) : null;
    const tDot = dotRef.current
      ? createRevealController(dotRef.current, { fromY: null, config: SPRING_CONFIGS.REVEAL, mode: "forward" })
      : null;

    const headIO = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const active = entry.isIntersecting;
          tLine0?.setActive(active, 0);
          tLine1?.setActive(active, 130);
          tDot?.setActive(active, 240);
        }
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    headIO.observe(headingEl);
    cleanups.push(() => {
      headIO.disconnect();
      tLine0?.destroy();
      tLine1?.destroy();
      tDot?.destroy();
    });

    TIMELINE_ENTRIES.forEach((entry, i) => {
      const row = rowRefs.current[i];
      const plateLayer = plateLayerRefs.current[i];
      const media = mediaRefs.current[i];
      const yearEl = yearRefs.current[i];
      const copyLayer = copyLayerRefs.current[i];
      const copyP = copyPRefs.current[i];
      if (!row || !plateLayer || !media || !yearEl) return;

      const yearCtrl = attachTextReveal(yearEl);
      const copyCtrl = copyP
        ? createRevealController(copyP, { fromY: "0.75rem", config: SPRING_CONFIGS.COPY, mode: "forward" })
        : null;

      const plateTravel = PARALLAX.plate[entry.frame];
      const stPlate = createScrollTrigger({
        element: row,
        start: "top_bottom",
        end: "bottom_top",
        scrub: true,
        from: px(plateTravel),
        to: px(-plateTravel),
        onValue: (val) => {
          plateLayer.style.transform = `translate3d(0, ${val}, 0)`;
        },
      });
      const stMedia = createScrollTrigger({
        element: row,
        start: "top_bottom",
        end: "top_center",
        scrub: true,
        from: "-10%",
        to: "0%",
        onValue: (val) => {
          media.style.transform = `translate3d(0, ${val}, 0)`;
        },
      });
      const stCopy = copyLayer
        ? createScrollTrigger({
            element: row,
            start: "top_bottom",
            end: "bottom_top",
            scrub: true,
            from: px(PARALLAX.copy),
            to: px(-PARALLAX.copy),
            onValue: (val) => {
              copyLayer.style.transform = `translate3d(0, ${val}, 0)`;
            },
          })
        : null;

      const yearSettleSpring = createSpring({
        from: 1,
        config: SPRING_CONFIGS.YEAR_SETTLE,
        precision: 0.001,
        onUpdate: (v) => {
          yearEl.style.opacity = `${v}`;
        },
      });

      const unsubIO = observeInView(row, "0% 0% -25% 0%", () => {
        yearCtrl.setActive(true, 0);
        if (entry.frame === "centre") {
          yearSettleSpring.to(YEAR_RESTING, { delay: YEAR_HOLD, immediate: reduced });
        }
        copyCtrl?.setActive(true, 220);
      });

      cleanups.push(() => {
        unsubIO();
        yearSettleSpring.stop();
        stPlate.destroy();
        stMedia.destroy();
        stCopy?.destroy();
        yearCtrl.destroy();
        copyCtrl?.destroy();
      });
    });

    // Rail SVG
    const totalHeight = TOP_PAD + TIMELINE_ENTRIES.reduce((sum, e) => sum + ROW_HEIGHT[e.frame], 0);
    const lastTop = TOP_PAD + TIMELINE_ENTRIES.slice(0, -1).reduce((sum, e) => sum + ROW_HEIGHT[e.frame], 0);
    const restAbsolute = lastTop + ROW_HEIGHT[TIMELINE_ENTRIES[TIMELINE_ENTRIES.length - 1].frame] / 2 - MARK_RISE;

    let currentProgress = 0;
    let railNodes: { progressRect: SVGRectElement; markerRect: SVGRectElement; rest: number } | null = null;
    const svgNS = "http://www.w3.org/2000/svg";

    const applyRail = (p: number) => {
      if (!railNodes) return;
      const run = p * railNodes.rest;
      railNodes.progressRect.setAttribute("height", `${run}`);
      railNodes.markerRect.setAttribute(
        "transform",
        `translate(8 ${run}) rotate(${(run / railNodes.rest) * 1800})`,
      );
    };

    const buildRail = () => {
      const narrow = window.innerWidth < 1024;
      const origin = narrow ? TOP_PAD : 0;
      const viewH = totalHeight - origin;
      const rest = restAbsolute - origin;
      const markSize = narrow ? 20 : 9;

      railEl.innerHTML = "";
      const svg = document.createElementNS(svgNS, "svg");
      svg.setAttribute("viewBox", `0 0 16 ${viewH}`);
      svg.setAttribute("overflow", "visible");
      svg.setAttribute("class", "size-full");
      svg.setAttribute("aria-hidden", "true");

      if (origin === 0) {
        const solidLine = document.createElementNS(svgNS, "line");
        solidLine.setAttribute("x1", "8");
        solidLine.setAttribute("y1", "0");
        solidLine.setAttribute("x2", "8");
        solidLine.setAttribute("y2", `${RAIL_SOLID}`);
        solidLine.setAttribute("stroke", "var(--timeline-rail)");
        solidLine.setAttribute("stroke-width", "1");
        svg.appendChild(solidLine);
      }

      const dashedLine = document.createElementNS(svgNS, "line");
      dashedLine.setAttribute("x1", "8");
      dashedLine.setAttribute("y1", `${origin === 0 ? RAIL_SOLID + RAIL_GAP : 0}`);
      dashedLine.setAttribute("x2", "8");
      dashedLine.setAttribute("y2", `${rest}`);
      dashedLine.setAttribute("stroke", "var(--timeline-rail)");
      dashedLine.setAttribute("stroke-width", "1");
      dashedLine.setAttribute("stroke-dasharray", `${RAIL_DASH} ${RAIL_DASH}`);
      svg.appendChild(dashedLine);

      const progressRect = document.createElementNS(svgNS, "rect");
      progressRect.setAttribute("x", "7.5");
      progressRect.setAttribute("y", "0");
      progressRect.setAttribute("width", "1");
      progressRect.setAttribute("height", "0");
      progressRect.setAttribute("fill", "var(--foreground-on-dark)");
      svg.appendChild(progressRect);

      const markerRect = document.createElementNS(svgNS, "rect");
      markerRect.setAttribute("x", `${-markSize / 2}`);
      markerRect.setAttribute("y", `${-markSize / 2}`);
      markerRect.setAttribute("width", `${markSize}`);
      markerRect.setAttribute("height", `${markSize}`);
      markerRect.setAttribute("fill", "#ffffff");
      svg.appendChild(markerRect);

      railEl.appendChild(svg);
      railNodes = { progressRect, markerRect, rest };
      applyRail(currentProgress);
    };

    buildRail();
    let wasNarrow = window.innerWidth < 1024;
    const onResize = () => {
      const nowNarrow = window.innerWidth < 1024;
      if (nowNarrow !== wasNarrow) {
        wasNarrow = nowNarrow;
        buildRail();
      }
    };
    window.addEventListener("resize", onResize, { passive: true });

    const stRail = createScrollTrigger({
      element: railEl,
      start: "top_center",
      end: "bottom_bottom",
      scrub: true,
      smoothConfig: SPRING_CONFIGS.TRIGGER,
      onProgress: (v) => {
        currentProgress = v;
        applyRail(v);
      },
    });

    return () => {
      window.removeEventListener("resize", onResize);
      stRail.destroy();
      cleanups.forEach((fn) => fn());
    };
  }, []);

  const handleEnter = (i: number) => {
    if (isReducedMotion() || !window.matchMedia("(hover: hover)").matches) return;
    rowsRef.current?.classList.add("has-hover");
    rowRefs.current[i]?.classList.add("is-hovered");
  };

  const handleLeave = (i: number) => {
    rowsRef.current?.classList.remove("has-hover");
    rowRefs.current[i]?.classList.remove("is-hovered");
  };

  return (
    <section data-timeline aria-label="From karts to F1">
      <ChequeredDissolve carry="light" zIndex={30} />
      <div className="timeline-inner">
        <h2 className="timeline-heading" ref={headingRef}>
          <span
            className="timeline-heading-line"
            ref={line0Ref}
            data-text-reveal="words"
            data-stagger="110"
            data-config="REVEAL"
            data-mode="forward"
          >
            from karts
          </span>
          <span className="timeline-heading-line">
            <span
              ref={line1Ref}
              data-text-reveal="words"
              data-stagger="110"
              data-config="REVEAL"
              data-mode="forward"
            >
              to f1
            </span>
            <span style={{ color: "var(--foreground-on-dark)" }} ref={dotRef} aria-hidden="true">.</span>
          </span>
        </h2>

        <div className="timeline-rail" ref={railRef} aria-hidden="true" />

        <div className="timeline-rows" ref={rowsRef}>
          {TIMELINE_ENTRIES.map((entry, index) => {
            const imgSrc = assetUrl(`timeline/${entry.year}.webp`);
            return (
              <div
                key={entry.year}
                className="timeline-row"
                data-frame={entry.frame}
                data-align={entry.align}
                data-mobile-side={index % 2 === 0 ? "left" : "right"}
                ref={(el) => {
                  rowRefs.current[index] = el;
                }}
              >
                <div
                  className="timeline-plate-layer"
                  ref={(el) => {
                    plateLayerRefs.current[index] = el;
                  }}
                >
                  <div
                    className="timeline-plate"
                    onPointerEnter={() => handleEnter(index)}
                    onPointerLeave={() => handleLeave(index)}
                  >
                    <div className="timeline-plate-fill">
                      <div
                        className="timeline-plate-media"
                        ref={(el) => {
                          mediaRefs.current[index] = el;
                        }}
                      >
                        <img
                          src={imgSrc}
                          crossOrigin="anonymous"
                          decoding="async"
                          width={1420}
                          height={1016}
                          alt={entry.alt}
                          onError={() => reportAssetFailure(imgSrc)}
                        />
                      </div>
                    </div>
                    <svg
                      className="timeline-plate-outline"
                      viewBox="0 0 710.995 462.995"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      <path
                        d={PLATE_OUTLINE}
                        fill="none"
                        stroke="var(--timeline-outline)"
                        strokeWidth="1"
                        vectorEffect="non-scaling-stroke"
                      />
                    </svg>
                  </div>

                  <div
                    className="timeline-year"
                    ref={(el) => {
                      yearRefs.current[index] = el;
                    }}
                    data-text-reveal="letters"
                    data-stagger="26"
                    data-config="YEAR"
                    data-mode="forward"
                  >
                    {entry.year}
                  </div>
                </div>

                {entry.frame === "centre" && entry.lead && entry.body && (
                  <div
                    className="timeline-copy-layer"
                    ref={(el) => {
                      copyLayerRefs.current[index] = el;
                    }}
                  >
                    <p
                      className="timeline-copy"
                      ref={(el) => {
                        copyPRefs.current[index] = el;
                      }}
                      style={{ "--copy-w": px(entry.copyWidth ?? 260) } as React.CSSProperties}
                    >
                      <strong>{entry.lead}</strong> {entry.body}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
