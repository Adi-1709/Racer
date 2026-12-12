"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { assetUrl, reportAssetFailure } from "@/lib/assets";
import { attachContourCanvas } from "@/lib/contours";
import { PADDOCK_ROUNDS } from "@/lib/site-data";
import {
  attachTextReveal,
  createRevealController,
  createScrollTrigger,
  createTween,
  EASINGS,
  isReducedMotion,
  observeInView,
  SPRING_CONFIGS,
} from "@/lib/motion";
import { ChequeredDissolve } from "./ChequeredDissolve";

const LINKS = [
  { x: 416, width: 126, dir: 1 },
  { x: 580, width: 128, dir: 1 },
  { x: 743, width: 136, dir: -1 },
  { x: 914, width: 124, dir: -1 },
] as const;

const px = (v: number) => `${((v / 1440) * 100).toFixed(4)}cqw`;
const spread = (x: number) => `calc(50% + ${px(x - 720)} * var(--cal-spread, 1))`;

const CARD_DELAY = 560;
const CARD_STAGGER = 90;
const PULSE_MS = 3200;
const PULSE_REACH = 3.4;
const CRAWL_MS = 5200;

function BracketBoxCorners({ stroke = "currentColor" }: { stroke?: string }) {
  return (
    <>
      <svg className="paddock-bracket-corner paddock-bracket-corner--tl is-tl" viewBox="0 0 10.5 10.5" aria-hidden="true">
        <path d="M0 0.5H10V10.5" fill="none" stroke={stroke} vectorEffect="non-scaling-stroke" />
      </svg>
      <svg className="paddock-bracket-corner paddock-bracket-corner--tr is-tr" viewBox="0 0 10.5 10.5" aria-hidden="true">
        <path d="M0 0.5H10V10.5" fill="none" stroke={stroke} vectorEffect="non-scaling-stroke" />
      </svg>
      <svg className="paddock-bracket-corner paddock-bracket-corner--bl is-bl" viewBox="0 0 10.5 10.5" aria-hidden="true">
        <path d="M0 0.5H10V10.5" fill="none" stroke={stroke} vectorEffect="non-scaling-stroke" />
      </svg>
      <svg className="paddock-bracket-corner paddock-bracket-corner--br is-br" viewBox="0 0 10.5 10.5" aria-hidden="true">
        <path d="M0 0.5H10V10.5" fill="none" stroke={stroke} vectorEffect="non-scaling-stroke" />
      </svg>
    </>
  );
}

export function PaddockSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const contourRef = useRef<HTMLCanvasElement>(null);
  const portraitLayerRef = useRef<HTMLDivElement>(null);

  const line0Ref = useRef<HTMLSpanElement>(null);
  const line1Ref = useRef<HTMLSpanElement>(null);
  const dotRef = useRef<HTMLSpanElement>(null);
  const reportRef = useRef<HTMLParagraphElement>(null);
  const ctaWrapRef = useRef<HTMLDivElement>(null);
  const meetFrameRef = useRef<HTMLDivElement>(null);
  const meetColRef = useRef<HTMLDListElement>(null);
  const statsFrameRef = useRef<HTMLDivElement>(null);
  const ruleRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const figRefs = useRef<(HTMLElement | null)[]>([]);

  const calRef = useRef<HTMLDivElement>(null);
  const connectorRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cardRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const nameRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const markerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const pulseCircleRef = useRef<SVGCircleElement>(null);
  const liveBracketRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const contour = contourRef.current;
    const portraitLayer = portraitLayerRef.current;
    const calEl = calRef.current;
    if (!section || !contour || !portraitLayer || !calEl) return;

    const reduced = isReducedMotion();
    const unsubContour = attachContourCanvas(contour, "--paddock-contour");

    const stPortrait = createScrollTrigger({
      element: section,
      start: "top_bottom",
      end: "bottom_top",
      scrub: true,
      from: "0cqw",
      to: "-3.3333cqw",
      onValue: (val) => {
        portraitLayer.style.transform = `translate3d(0, ${val}, 0)`;
      },
    });

    const pLine0 = line0Ref.current ? attachTextReveal(line0Ref.current) : null;
    const pLine1 = line1Ref.current ? attachTextReveal(line1Ref.current) : null;
    const pDot = dotRef.current
      ? createRevealController(dotRef.current, { fromY: null, config: SPRING_CONFIGS.REVEAL, mode: "forward" })
      : null;
    const pReport = reportRef.current ? attachTextReveal(reportRef.current) : null;
    const pCta = ctaWrapRef.current
      ? createRevealController(ctaWrapRef.current, { fromY: "0.75rem", config: SPRING_CONFIGS.REVEAL, mode: "forward" })
      : null;
    const pMeetFrame = meetFrameRef.current
      ? createRevealController(meetFrameRef.current, { fromY: null, config: SPRING_CONFIGS.REVEAL, mode: "forward" })
      : null;
    const pMeetCol = meetColRef.current
      ? createRevealController(meetColRef.current, { fromY: "0.75rem", config: SPRING_CONFIGS.REVEAL, mode: "forward" })
      : null;
    const pStatsFrame = statsFrameRef.current
      ? createRevealController(statsFrameRef.current, { fromY: null, config: SPRING_CONFIGS.REVEAL, mode: "forward" })
      : null;

    const pRules = ruleRefs.current
      .filter((el): el is HTMLDivElement => Boolean(el))
      .map((el) =>
        createRevealController(el, {
          fromY: null,
          fromScaleX: 0,
          config: SPRING_CONFIGS.REVEAL,
          mode: "forward",
        }),
      );
    const pRows = rowRefs.current
      .filter((el): el is HTMLDivElement => Boolean(el))
      .map((el) =>
        createRevealController(el, { fromY: "0.75rem", config: SPRING_CONFIGS.ROW, mode: "forward" }),
      );
    const pFigs = figRefs.current.map((el) => (el ? attachTextReveal(el) : null));

    const MEET_DELAY = 320;
    const STATS_DELAY = 460;
    const ROW_STAGGER = 90;

    const paddockIO = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const active = entry.isIntersecting;
          pLine0?.setActive(active, 0);
          pLine1?.setActive(active, 130);
          pDot?.setActive(active, 240);
          pReport?.setActive(active, 350);
          pCta?.setActive(active, 520);
          pMeetFrame?.setActive(active, MEET_DELAY);
          pMeetCol?.setActive(active, 410);
          pStatsFrame?.setActive(active, STATS_DELAY);
          pRules.forEach((r, i) => r.setActive(active, STATS_DELAY + i * ROW_STAGGER));
          pRows.forEach((r, i) => r.setActive(active, STATS_DELAY + i * ROW_STAGGER + 40));
          pFigs.forEach((f, i) => f?.setActive(active, STATS_DELAY + i * ROW_STAGGER + 120));
        }
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    paddockIO.observe(section);

    // Calendar controllers
    const connectorCtrls = connectorRefs.current
      .filter((el): el is HTMLDivElement => Boolean(el))
      .map((el) =>
        createRevealController(el, {
          fromY: null,
          fromScaleX: 0,
          config: SPRING_CONFIGS.REVEAL,
          mode: "forward",
        }),
      );
    const cardCtrls = cardRefs.current
      .filter((el): el is HTMLAnchorElement => Boolean(el))
      .map((el) => createRevealController(el, { fromY: "0.5rem", config: SPRING_CONFIGS.REVEAL, mode: "forward" }));
    const nameCtrls = nameRefs.current
      .filter((el): el is HTMLSpanElement => Boolean(el))
      .map((el) => createRevealController(el, { fromY: "0.3em", config: SPRING_CONFIGS.NAME, mode: "forward" }));
    const markerCtrls = markerRefs.current
      .filter((el): el is HTMLDivElement => Boolean(el))
      .map((el) => createRevealController(el, { fromY: null, config: SPRING_CONFIGS.REVEAL, mode: "forward" }));
    const liveBracketCtrl = liveBracketRef.current
      ? createRevealController(liveBracketRef.current, { fromY: null, config: SPRING_CONFIGS.REVEAL, mode: "forward" })
      : null;

    const unsubCalView = observeInView(calEl, "0% 0% -20% 0%", () => {
      connectorCtrls.forEach((c, i) => c.setActive(true, CARD_DELAY + i * CARD_STAGGER));
      cardCtrls.forEach((c, i) => c.setActive(true, CARD_DELAY + i * CARD_STAGGER));
      nameCtrls.forEach((c, i) => c.setActive(true, CARD_DELAY + i * CARD_STAGGER + 110));
      markerCtrls.forEach((c, i) => c.setActive(true, CARD_DELAY + i * CARD_STAGGER + 60));
      liveBracketCtrl?.setActive(true, CARD_DELAY + 5 * CARD_STAGGER);
    });

    const crawlTween = createTween({
      duration: CRAWL_MS,
      easing: EASINGS.linear,
      loop: true,
      onUpdate: (u) => {
        const step = 11.45;
        LINKS.forEach((l, idx) => {
          const el = connectorRefs.current[idx];
          if (el) {
            el.style.backgroundPositionX = `${(((l.dir * u * step) / 1440) * 100).toFixed(4)}cqw`;
          }
        });
      },
    });
    const pulseTween = createTween({
      duration: PULSE_MS,
      easing: EASINGS.easeOutQuad,
      loop: true,
      onUpdate: (v) => {
        if (!pulseCircleRef.current) return;
        pulseCircleRef.current.setAttribute("r", `${5.5 + v * 5.5 * PULSE_REACH}`);
        pulseCircleRef.current.setAttribute("opacity", `${0.5 * (1 - v) * (1 - v)}`);
      },
    });

    const calLoopIO = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting && !reduced) {
          crawlTween.start();
          pulseTween.start();
        } else {
          crawlTween.pause();
          pulseTween.pause();
        }
      }
    });
    calLoopIO.observe(section);

    return () => {
      unsubContour();
      stPortrait.destroy();
      paddockIO.disconnect();
      unsubCalView();
      crawlTween.stop();
      pulseTween.stop();
      calLoopIO.disconnect();
      pLine0?.destroy();
      pLine1?.destroy();
      pDot?.destroy();
      pReport?.destroy();
      pCta?.destroy();
      pMeetFrame?.destroy();
      pMeetCol?.destroy();
      pStatsFrame?.destroy();
      pRules.forEach((c) => c.destroy());
      pRows.forEach((c) => c.destroy());
      pFigs.forEach((c) => c?.destroy());
      connectorCtrls.forEach((c) => c.destroy());
      cardCtrls.forEach((c) => c.destroy());
      nameCtrls.forEach((c) => c.destroy());
      markerCtrls.forEach((c) => c.destroy());
      liveBracketCtrl?.destroy();
    };
  }, []);

  const portraitSrc = assetUrl("paddock/portrait.webp");

  return (
    <section ref={sectionRef} data-paddock aria-label="From the paddock">
      <canvas className="contour-canvas" ref={contourRef} aria-hidden="true" />
      <div className="paddock-band" aria-hidden="true" />
      <div className="paddock-portrait-layer" ref={portraitLayerRef}>
        <img
          src={portraitSrc}
          crossOrigin="anonymous"
          decoding="async"
          width={1350}
          height={1165}
          className="paddock-portrait"
          alt="Kimi Antonelli in the paddock"
          onError={() => reportAssetFailure(portraitSrc)}
        />
      </div>
      <div className="paddock-melt" aria-hidden="true" />
      <ChequeredDissolve carry="dark" zIndex={30} />

      <h2 className="paddock-heading">
        <span
          className="paddock-heading-line"
          ref={line0Ref}
          data-text-reveal="words"
          data-stagger="110"
          data-config="REVEAL"
          data-mode="forward"
        >
          from the
        </span>
        <span className="paddock-heading-line">
          <span
            ref={line1Ref}
            data-text-reveal="words"
            data-stagger="110"
            data-config="REVEAL"
            data-mode="forward"
          >
            paddock
          </span>
          <span className="paddock-heading-dot" ref={dotRef} aria-hidden="true">.</span>
        </span>
      </h2>

      <div className="paddock-intro-col">
        <p
          className="paddock-report"
          ref={reportRef}
          data-text-reveal="words"
          data-stagger="30"
          data-config="COPY_SEASON"
          data-gap="0.22"
          data-mode="forward"
        >
          A composed drive through a difficult weekend secured another podium — and kept Kimi at the top of the championship.
        </p>
        <div ref={ctaWrapRef}>
          <Link href="/stories/hungarian-gp" className="chamfer-cta">
            <svg className="chamfer-cta-svg" viewBox="0 0 217 50" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0.5 0.5H216.5V42L209 49.5H0.5Z" fill="var(--surface-black)" />
              <path className="cta-flood" d="M0.5 0.5H216.5V42L209 49.5H0.5Z" fill="var(--accent)" />
              <path d="M0.5 0.5H216.5V42L209 49.5H0.5Z" fill="none" stroke="var(--accent)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            </svg>
            <span className="chamfer-cta-inner">
              <span className="chamfer-cta-label">read story</span>
              <svg className="chamfer-cta-arrow" viewBox="0 0 13.71 10.71" fill="none" aria-hidden="true">
                <path d="M0 5.35H13M8 10.35L13 5.35L8 0.35" />
              </svg>
            </span>
          </Link>
        </div>
      </div>

      <div className="paddock-panels">
        <div className="paddock-bracket-box paddock-meet-frame" ref={meetFrameRef} aria-hidden="true">
          <BracketBoxCorners />
        </div>
        <dl className="paddock-meet-col" ref={meetColRef}>
          <dt>hungarian gp</dt>
          <dd>silverstone</dd>
          <dd>july 12, 2026</dd>
        </dl>

        <div className="paddock-bracket-box paddock-stats-frame" ref={statsFrameRef} aria-hidden="true">
          <BracketBoxCorners />
        </div>
        <dl className="paddock-stats-col">
          {[
            { icon: "paddock/icon-flag.svg", label: "last result", val: "P4" },
            { icon: "paddock/icon-bars.svg", label: "points gained", val: "+12" },
            { icon: "paddock/icon-trophy.svg", label: "championship", val: "P1" },
            { icon: "paddock/icon-gauge.svg", label: "points", val: "118" },
          ].map((stat, idx) => (
            <React.Fragment key={stat.label}>
              <div
                className="paddock-stat-row"
                ref={(el) => {
                  rowRefs.current[idx] = el;
                }}
              >
                <img
                  src={assetUrl(stat.icon)}
                  crossOrigin="anonymous"
                  className="paddock-stat-icon"
                  alt=""
                  aria-hidden="true"
                  onError={() => reportAssetFailure(assetUrl(stat.icon))}
                />
                <div className="paddock-stat-meta">
                  <dt className="paddock-stat-label">{stat.label}</dt>
                  <dd
                    className="paddock-stat-value"
                    ref={(el) => {
                      figRefs.current[idx] = el;
                    }}
                    data-text-reveal="letters"
                    data-stagger="24"
                    data-config="FIGURE"
                    data-mode="forward"
                  >
                    {stat.val}
                  </dd>
                </div>
              </div>
              {idx < 3 && (
                <div
                  className="paddock-stat-rule"
                  ref={(el) => {
                    ruleRefs.current[idx] = el;
                  }}
                  aria-hidden="true"
                />
              )}
            </React.Fragment>
          ))}
        </dl>
      </div>

      <div data-paddock-calendar ref={calRef}>
        {LINKS.map((l, i) => (
          <div
            key={i}
            className="cal-connector"
            ref={(el) => {
              connectorRefs.current[i] = el;
            }}
            style={{
              left: spread(l.x),
              width: `calc(${px(l.width)} * var(--cal-spread, 1))`,
            }}
          />
        ))}

        {PADDOCK_ROUNDS.map((r, i) => {
          const cx = r.x + r.width / 2;
          return (
            <React.Fragment key={r.num}>
              <Link
                href={r.live ? "/next-race" : `/season?round=${r.num}`}
                className={`cal-card${r.live ? " is-live" : ""}`}
                data-round={r.num}
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                style={
                  {
                    left: `calc(${spread(cx)} - ${px(r.width / 2)})`,
                    "--cal-card-w": px(r.width),
                  } as React.CSSProperties
                }
                onPointerEnter={() => {
                  if (r.live) calRef.current?.classList.add("is-live-hover");
                }}
                onPointerLeave={() => {
                  if (r.live) calRef.current?.classList.remove("is-live-hover");
                }}
              >
                <span className="cal-round">{r.round}</span>
                <span
                  className="cal-name"
                  ref={(el) => {
                    nameRefs.current[i] = el;
                  }}
                >
                  {r.name}
                </span>
                <span className="cal-date">{r.date}</span>
              </Link>

              <div
                className="cal-marker"
                ref={(el) => {
                  markerRefs.current[i] = el;
                }}
                style={{ left: spread(cx) }}
              >
                {r.marker === "live" ? (
                  <svg className="cal-marker-svg" viewBox="0 0 11 11" aria-hidden="true">
                    <circle cx="5.5" cy="5.5" r="5.5" fill="var(--accent)" />
                    <circle
                      ref={pulseCircleRef}
                      cx="5.5"
                      cy="5.5"
                      r="5.5"
                      fill="none"
                      stroke="var(--accent)"
                      strokeWidth="1"
                      vectorEffect="non-scaling-stroke"
                      opacity="0"
                    />
                  </svg>
                ) : r.marker === "ring" ? (
                  <svg className="cal-marker-svg" viewBox="0 0 11 11" aria-hidden="true">
                    <circle
                      cx="5.5"
                      cy="5.5"
                      r="5"
                      fill="none"
                      stroke="var(--foreground-on-dark)"
                      strokeWidth="1"
                      vectorEffect="non-scaling-stroke"
                    />
                  </svg>
                ) : (
                  r.marker
                )}
              </div>
            </React.Fragment>
          );
        })}

        <div
          className="cal-live-bracket"
          ref={liveBracketRef}
          style={{
            left: spread(669),
            width: `calc(${px(781 - 669)} * var(--cal-spread, 1))`,
          }}
          aria-hidden="true"
        >
          <BracketBoxCorners stroke="var(--accent)" />
        </div>
      </div>
    </section>
  );
}
