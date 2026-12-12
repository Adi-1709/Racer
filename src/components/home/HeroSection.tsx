"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { assetUrl, reportAssetFailure } from "@/lib/assets";
import type { HeroScene } from "@/lib/hero-scene";
import {
  attachTextReveal,
  createRevealController,
  createSpring,
  isReducedMotion,
  SPRING_CONFIGS,
  subscribe,
} from "@/lib/motion";
import { useStore } from "@/lib/store-context";
import { BracketCorners } from "@/components/BracketPanel";
import { MobileNavSheet } from "@/components/MobileNavSheet";

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const sceneWrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fitBoxRef = useRef<HTMLDivElement>(null);

  const veilRef = useRef<HTMLDivElement>(null);
  const veilHelmetBoxRef = useRef<HTMLDivElement>(null);
  const veilCenterRef = useRef<HTMLDivElement>(null);
  const veilHelmetFillRef = useRef<HTMLDivElement>(null);
  const veilNameRef = useRef<HTMLParagraphElement>(null);
  const veilMeterTrackRef = useRef<HTMLDivElement>(null);
  const veilMeterFillRef = useRef<HTMLDivElement>(null);

  const mastheadRef = useRef<HTMLElement>(null);
  const driverIdRef = useRef<HTMLSpanElement>(null);
  const heroNameRef = useRef<HTMLHeadingElement>(null);
  const metaRefs = useRef<(HTMLLIElement | null)[]>([]);
  const heroPanelsRef = useRef<HTMLDivElement>(null);
  const statRefs = useRef<(HTMLElement | null)[]>([]);
  const heroActionsRef = useRef<HTMLDivElement>(null);

  const [noWebgl, setNoWebgl] = useState(false);
  const [veilRemoved, setVeilRemoved] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [trailerOpen, setTrailerOpen] = useState(false);
  const { totalCount, openDrawer } = useStore();

  useEffect(() => {
    const helmetMaskUrl = assetUrl("hero/ui/helmet-mask.png");
    if (veilHelmetBoxRef.current) {
      veilHelmetBoxRef.current.style.webkitMaskImage = `url("${helmetMaskUrl}")`;
      veilHelmetBoxRef.current.style.maskImage = `url("${helmetMaskUrl}")`;
    }
    const probe = new Image();
    probe.crossOrigin = "anonymous";
    probe.onerror = () => reportAssetFailure(helmetMaskUrl);
    probe.src = helmetMaskUrl;

    const section = sectionRef.current;
    const sceneWrap = sceneWrapRef.current;
    const canvas = canvasRef.current;
    const fitBox = fitBoxRef.current;
    if (!section || !sceneWrap || !canvas || !fitBox) return;

    const reduced = isReducedMotion();

    // Initialize text & block reveals
    const mastheadCtrl = mastheadRef.current
      ? createRevealController(mastheadRef.current, { fromY: "1.25rem", config: SPRING_CONFIGS.REVEAL, mode: "once" })
      : null;
    const driverIdCtrl = driverIdRef.current
      ? createRevealController(driverIdRef.current, { fromY: null, config: SPRING_CONFIGS.REVEAL, mode: "once" })
      : null;
    const heroNameCtrl = heroNameRef.current ? attachTextReveal(heroNameRef.current) : null;
    const metaCtrls = metaRefs.current
      .filter((el): el is HTMLLIElement => Boolean(el))
      .map((el) => createRevealController(el, { fromY: "0.75rem", config: SPRING_CONFIGS.REVEAL, mode: "once" }));
    const panelsCtrl = heroPanelsRef.current
      ? createRevealController(heroPanelsRef.current, { fromY: "1.25rem", config: SPRING_CONFIGS.REVEAL, mode: "once" })
      : null;
    const statCtrls = statRefs.current
      .filter((el): el is HTMLElement => Boolean(el))
      .map((el) => attachTextReveal(el));
    const actionsCtrl = heroActionsRef.current
      ? createRevealController(heroActionsRef.current, { fromY: "1.25rem", config: SPRING_CONFIGS.REVEAL, mode: "once" })
      : null;

    // Loading veil springs
    const progressSpring = createSpring({
      from: 0,
      config: SPRING_CONFIGS.PROGRESS_WAITING,
      precision: 0.001,
      onUpdate: (v) => {
        if (veilHelmetFillRef.current) veilHelmetFillRef.current.style.transform = `scaleY(${v})`;
        if (veilMeterFillRef.current) veilMeterFillRef.current.style.transform = `scaleX(${v})`;
      },
    });
    progressSpring.to(0.7, { config: SPRING_CONFIGS.PROGRESS_WAITING });

    const veilNameSpring = createSpring({
      from: 0,
      config: SPRING_CONFIGS.LABEL,
      precision: 0.001,
      onUpdate: (v) => {
        if (!veilNameRef.current) return;
        veilNameRef.current.style.opacity = `${Math.max(0, Math.min(1, v))}`;
        veilNameRef.current.style.transform = `translateY(${((1 - v) * 0.6).toFixed(4)}rem)`;
      },
    });
    veilNameSpring.to(1, { delay: 260, immediate: reduced });

    const veilClearSpring = createSpring({
      from: 1,
      config: SPRING_CONFIGS.CLEAR,
      precision: 0.001,
      onUpdate: (v) => {
        const clamped = Math.max(0, Math.min(1, v));
        if (veilCenterRef.current) {
          veilCenterRef.current.style.opacity = `${clamped}`;
          veilCenterRef.current.style.transform = `translateY(${((clamped - 1) * 0.75).toFixed(4)}rem)`;
        }
        if (veilMeterTrackRef.current) {
          veilMeterTrackRef.current.style.opacity = `${clamped}`;
        }
      },
    });

    const veilLiftSpring = createSpring({
      from: 1,
      config: SPRING_CONFIGS.VEIL,
      precision: 0.001,
      onUpdate: (v) => {
        if (veilRef.current) {
          veilRef.current.style.opacity = `${Math.max(0, Math.min(1, v))}`;
        }
      },
    });

    let effectDisposed = false;
    let scene: HeroScene | null = null;
    let unsubPoll: (() => void) | null = null;
    let unsubRender: (() => void) | null = null;
    let unsubPointer: (() => void) | null = null;
    let ro: ResizeObserver | null = null;
    let io: IntersectionObserver | null = null;
    let coarseMedia: MediaQueryList | null = null;
    let onCoarseChange: (() => void) | null = null;
    let resizeRaf = 0;
    let t1: number | undefined;
    let t2: number | undefined;
    let readyFired = false;

    const startPageEntrance = () => {
      scene?.beginRise();
      mastheadCtrl?.setActive(true, 0);
      driverIdCtrl?.setActive(true, 180);
      heroNameCtrl?.setActive(true, 180);
      metaCtrls.forEach((c, idx) => c.setActive(true, 180 + 260 + idx * 130));
      panelsCtrl?.setActive(true, 900);
      statCtrls.forEach((c, idx) => c.setActive(true, 900 + idx * 90));
      actionsCtrl?.setActive(true, 1500);
    };

    const onSceneReady = () => {
      if (readyFired || effectDisposed) return;
      readyFired = true;
      if (veilRef.current) {
        veilRef.current.classList.add("is-clearing");
        veilRef.current.setAttribute("aria-label", "Loaded");
      }
      progressSpring.to(1, { config: SPRING_CONFIGS.PROGRESS_READY, immediate: reduced });
      veilClearSpring.to(0, { immediate: reduced });

      const CLEAR_MS = 430;
      const PAUSE_MS = 240;
      const LIFT_TIMEOUT_MS = 3000;

      t1 = window.setTimeout(() => {
        if (effectDisposed) return;
        startPageEntrance();
        veilLiftSpring.to(0, { immediate: reduced });

        const finishRemove = () => {
          unsubPoll?.();
          unsubPoll = null;
          if (!effectDisposed) setVeilRemoved(true);
        };

        unsubPoll = subscribe(() => {
          if (!veilRef.current) {
            finishRemove();
            return;
          }
          const op = parseFloat(getComputedStyle(veilRef.current).opacity);
          if (op <= 0.004) finishRemove();
        }, () => 0);

        t2 = window.setTimeout(finishRemove, LIFT_TIMEOUT_MS);
      }, reduced ? 0 : CLEAR_MS + PAUSE_MS);
    };

    void import("@/lib/hero-scene")
      .then(({ DEFAULT_PARAMS, fitSubjectToBox, HeroScene: HeroSceneCtor }) => {
        if (effectDisposed) return;
        try {
          scene = new HeroSceneCtor(canvas);
        } catch {
          scene = null;
        }

        if (!scene) {
          setNoWebgl(true);
          onSceneReady();
          return;
        }

        scene.onReady = onSceneReady;

        const applyFit = () => {
          if (!scene) return;
          const s = section.getBoundingClientRect();
          const hasBox = fitBox.offsetParent !== null;
          const b = hasBox ? fitBox.getBoundingClientRect() : null;
          scene.setParams({
            ...DEFAULT_PARAMS,
            ...(hasBox && b
              ? fitSubjectToBox(
                  DEFAULT_PARAMS,
                  { top: b.top - s.top, height: b.height },
                  sceneWrap.clientHeight,
                )
              : null),
            ...(window.matchMedia("(max-width: 1023px)").matches ? { bgRevealOpacity: 0 } : null),
            ...(window.matchMedia("(hover: none)").matches ? { autoSweepAmount: 0.76 } : null),
            ...(window.matchMedia("(max-width: 639px)").matches
              ? { sweepRadius: 0.95, sweepWarp: 0.18, autoSweepAmount: 0.55 }
              : null),
            ...(scene.tier.reveal ? null : { autoSweepAmount: 0 }),
          });
        };

        const handlePointerMove = (e: PointerEvent) => {
          if (!scene) return;
          const x = (e.clientX / (window.innerWidth || 1)) * 2 - 1;
          const y = (e.clientY / (window.innerHeight || 1)) * 2 - 1;
          scene.setPointer(x, y);
        };

        let pointerBound = false;
        const syncPointer = (enabled: boolean) => {
          if (enabled && !pointerBound) {
            window.addEventListener("pointermove", handlePointerMove, { passive: true });
            pointerBound = true;
          } else if (!enabled && pointerBound) {
            window.removeEventListener("pointermove", handlePointerMove);
            pointerBound = false;
          }
        };
        unsubPointer = () => syncPointer(false);

        scene.resize(sceneWrap.clientWidth || window.innerWidth, sceneWrap.clientHeight || window.innerHeight);
        applyFit();
        syncPointer(scene.tier.pointerEnabled);

        let lastWidth = sceneWrap.clientWidth;
        let lastCoarse = scene.tier.coarsePointer;

        const onContainerResize = () => {
          if (resizeRaf || !scene) return;
          resizeRaf = requestAnimationFrame(() => {
            resizeRaf = 0;
            if (!scene) return;
            const w = sceneWrap.clientWidth || window.innerWidth;
            const h = sceneWrap.clientHeight || window.innerHeight;
            const coarseNow = window.matchMedia("(hover: none) and (pointer: coarse)").matches;
            if (coarseNow && w === lastWidth && coarseNow === lastCoarse) return;
            if (w !== lastWidth || coarseNow !== lastCoarse) {
              const tier = scene.retune();
              syncPointer(tier.pointerEnabled);
            }
            lastWidth = w;
            lastCoarse = coarseNow;
            scene.resize(w, h);
            applyFit();
          });
        };

        ro = new ResizeObserver(onContainerResize);
        ro.observe(sceneWrap);

        coarseMedia = window.matchMedia("(hover: none) and (pointer: coarse)");
        onCoarseChange = () => {
          if (!scene) return;
          const tier = scene.retune();
          syncPointer(tier.pointerEnabled);
          applyFit();
        };
        coarseMedia.addEventListener("change", onCoarseChange);

        let heroInView = true;
        let heroCooldown = 10;
        io = new IntersectionObserver((entries) => {
          for (const entry of entries) {
            heroInView = entry.isIntersecting;
            if (heroInView) heroCooldown = 10;
          }
        });
        io.observe(section);

        const COVERED_AFTER = 1.15;
        unsubRender = subscribe(
          (time) => {
            if (!scene) return;
            if (document.visibilityState !== "visible") return;
            if (window.scrollY > window.innerHeight * COVERED_AFTER) return;
            if (!heroInView) {
              if (heroCooldown <= 0) return;
              heroCooldown -= 1;
            }
            scene.update(time);
          },
          () => scene?.tier.frameInterval ?? 0,
        );
      })
      .catch(() => {
        if (!effectDisposed) {
          setNoWebgl(true);
          onSceneReady();
        }
      });

    return () => {
      effectDisposed = true;
      if (t1) clearTimeout(t1);
      if (t2) clearTimeout(t2);
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      unsubPoll?.();
      unsubRender?.();
      unsubPointer?.();
      ro?.disconnect();
      io?.disconnect();
      if (coarseMedia && onCoarseChange) {
        coarseMedia.removeEventListener("change", onCoarseChange);
      }
      progressSpring.stop();
      veilNameSpring.stop();
      veilClearSpring.stop();
      veilLiftSpring.stop();
      mastheadCtrl?.destroy();
      driverIdCtrl?.destroy();
      heroNameCtrl?.destroy();
      metaCtrls.forEach((c) => c.destroy());
      panelsCtrl?.destroy();
      statCtrls.forEach((c) => c.destroy());
      actionsCtrl?.destroy();
      scene?.dispose();
    };
  }, []);

  return (
    <>
      <section
        ref={sectionRef}
        data-hero
        className={noWebgl ? "no-webgl" : undefined}
        aria-label="Kimi Antonelli"
      >
        <div className="hero-scene-wrap" ref={sceneWrapRef}>
          <canvas ref={canvasRef} id="hero-canvas" className="size-full" aria-hidden="true" />
          <img
            src={assetUrl("hero/ui/backdrop-lines.svg")}
            crossOrigin="anonymous"
            className="hero-fallback-bg"
            alt=""
            aria-hidden="true"
            onError={() => reportAssetFailure(assetUrl("hero/ui/backdrop-lines.svg"))}
          />
          <img
            src={assetUrl("hero/scene/person-diffuse.webp")}
            crossOrigin="anonymous"
            className="hero-fallback-person"
            alt="Kimi Antonelli"
            onError={() => reportAssetFailure(assetUrl("hero/scene/person-diffuse.webp"))}
          />
        </div>

        <div className="hero-figure-region" aria-hidden="true">
          <div data-hero-fit ref={fitBoxRef} />
          <div className="hero-mobile-ramp" />
        </div>

        <div className="hero-ramp" aria-hidden="true" />

        {!veilRemoved && (
          <div ref={veilRef} id="loading-veil" role="status" aria-label="Loading Grido1 Racing Systems">
            <div className="veil-center" ref={veilCenterRef}>
              <div className="veil-helmet-box" ref={veilHelmetBoxRef}>
                <div className="veil-helmet-ghost" />
                <div className="veil-helmet-fill" ref={veilHelmetFillRef} />
              </div>
              <p className="veil-name" ref={veilNameRef}>
                kimi antonelli
              </p>
            </div>
            <div className="veil-meter-track" ref={veilMeterTrackRef}>
              <div className="veil-meter-fill" ref={veilMeterFillRef} />
            </div>
          </div>
        )}

        <div className="hero-content">
          <header className="hero-masthead" ref={mastheadRef}>
            <Link href="/" className="hero-logo-link" aria-label="Grido1 Racing Systems">
              <img
                src={assetUrl("hero/ui/grido1-logo.webp")}
                crossOrigin="anonymous"
                width={424}
                height={97}
                className="hero-logo-img"
                alt="Grido1 Racing Systems"
                onError={() => reportAssetFailure(assetUrl("hero/ui/grido1-logo.webp"))}
              />
            </Link>

            <nav className="hero-nav-desktop" aria-label="Primary">
              <ul>
                <li><Link href="/driver" className="hero-nav-link">Driver</Link></li>
                <li><Link href="/season" className="hero-nav-link">SEASON</Link></li>
                <li><Link href="/journal" className="hero-nav-link">journal</Link></li>
                <li><Link href="/next-race" className="hero-nav-link">next race</Link></li>
                <li><Link href="/store" className="hero-nav-link">store</Link></li>
              </ul>
            </nav>

            <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
              {totalCount > 0 && (
                <button
                  type="button"
                  className="g1-bag-btn has-items"
                  onClick={openDrawer}
                  aria-label={`Open store bag with ${totalCount} items`}
                >
                  BAG [{totalCount}]
                </button>
              )}
              <Link href="/garage" className="hero-garage-link">
                <span aria-hidden="true">[&nbsp;</span>Garage<span aria-hidden="true">&nbsp;&rarr; ]</span>
              </Link>
              <button
                type="button"
                className="hero-burger"
                aria-label="Open menu"
                aria-expanded={sheetOpen}
                aria-controls="mobile-nav-sheet"
                onClick={() => setSheetOpen(true)}
              >
                <span />
                <span />
              </button>
            </div>
          </header>

          <div className="hero-middle">
            <div className="hero-identity">
              <div className="hero-name-wrap">
                <span className="hero-driver-id" ref={driverIdRef}>driver_012</span>
                <h1
                  className="hero-name"
                  ref={heroNameRef}
                  data-text-reveal="words"
                  data-stagger="110"
                  data-config="REVEAL"
                  data-mode="once"
                  data-gap="0.3"
                >
                  kimi antonelli
                </h1>
              </div>
              <ul className="hero-meta-list">
                <li
                  className="hero-meta-item"
                  ref={(el) => {
                    metaRefs.current[0] = el;
                  }}
                >
                  <img
                    src={assetUrl("hero/ui/flag-italy.webp")}
                    crossOrigin="anonymous"
                    width={18}
                    height={12}
                    className="hero-meta-flag"
                    alt="Italy"
                    onError={() => reportAssetFailure(assetUrl("hero/ui/flag-italy.webp"))}
                  />
                  <span>Italy</span>
                </li>
                <li
                  className="hero-meta-item"
                  ref={(el) => {
                    metaRefs.current[1] = el;
                  }}
                >
                  <img
                    src={assetUrl("hero/ui/icon-rookie.svg")}
                    crossOrigin="anonymous"
                    width={16}
                    height={16}
                    className="hero-meta-rookie"
                    alt=""
                    aria-hidden="true"
                    onError={() => reportAssetFailure(assetUrl("hero/ui/icon-rookie.svg"))}
                  />
                  <span>rookie season_2026</span>
                </li>
                <li
                  className="hero-meta-item"
                  ref={(el) => {
                    metaRefs.current[2] = el;
                  }}
                >
                  <img
                    src={assetUrl("hero/ui/mercedes-logo.webp")}
                    crossOrigin="anonymous"
                    width={14}
                    height={14}
                    className="hero-meta-merc"
                    alt=""
                    aria-hidden="true"
                    onError={() => reportAssetFailure(assetUrl("hero/ui/mercedes-logo.webp"))}
                  />
                  <span>Mercedes-AMG F1 Team</span>
                </li>
              </ul>
            </div>

            <div data-hero-panels ref={heroPanelsRef}>
              <Link href="/next-race" className="bracket-panel" aria-label="View Belgian GP race weekend hub">
                <BracketCorners />
                <p className="hero-panel-eyebrow">next race</p>
                <div className="hero-race-body">
                  <dl className="hero-race-dl">
                    <dt>belgian gp</dt>
                    <dd>spa-francorchamps</dd>
                    <dd><time dateTime="2026-07-27">27 jul 2026</time></dd>
                  </dl>
                  <img
                    src={assetUrl("hero/ui/circuit-spa.webp")}
                    crossOrigin="anonymous"
                    width={312}
                    height={199}
                    data-hero-map
                    alt="Spa-Francorchamps circuit layout"
                    onError={() => reportAssetFailure(assetUrl("hero/ui/circuit-spa.webp"))}
                  />
                </div>
              </Link>

              <Link href="/season" className="bracket-panel" aria-label="Explore full 2026 season telemetry">
                <BracketCorners />
                <p className="hero-panel-eyebrow">Season stats</p>
                <dl data-hero-stats>
                  <div className="hero-stat-cell">
                    <dt>Races</dt>
                    <dd
                      ref={(el) => {
                        statRefs.current[0] = el;
                      }}
                      data-text-reveal="letters"
                      data-stagger="26"
                      data-config="FIGURE"
                      data-mode="forward"
                    >
                      12
                    </dd>
                  </div>
                  <div className="hero-stat-cell">
                    <dt>Podiums</dt>
                    <dd
                      ref={(el) => {
                        statRefs.current[1] = el;
                      }}
                      data-text-reveal="letters"
                      data-stagger="26"
                      data-config="FIGURE"
                      data-mode="forward"
                    >
                      3
                    </dd>
                  </div>
                  <div className="hero-stat-cell">
                    <dt>Points</dt>
                    <dd
                      ref={(el) => {
                        statRefs.current[2] = el;
                      }}
                      data-text-reveal="letters"
                      data-stagger="26"
                      data-config="FIGURE"
                      data-mode="forward"
                    >
                      118
                    </dd>
                  </div>
                </dl>
              </Link>
            </div>
          </div>

          <div className="hero-actions" ref={heroActionsRef}>
            <button
              type="button"
              className="hero-trailer"
              onClick={() => setTrailerOpen(true)}
            >
              <img
                src={assetUrl("hero/ui/play-button.svg")}
                crossOrigin="anonymous"
                width={32}
                height={32}
                className="hero-trailer-icon"
                alt=""
                aria-hidden="true"
                onError={() => reportAssetFailure(assetUrl("hero/ui/play-button.svg"))}
              />
              <span className="hero-trailer-text">
                <span className="hero-trailer-title">watch trailer</span>
                <span className="hero-trailer-time">01:26</span>
              </span>
            </button>

            <Link href="/driver" className="hero-profile-cta">
              <svg className="cta-frame" viewBox="0 0 220 50" preserveAspectRatio="none" aria-hidden="true">
                <path d="M220 42L212.932 50H0V0H220V42Z" fill="#0E0F14" />
                <path className="cta-flood" d="M220 42L212.932 50H0V0H220V42Z" fill="var(--accent)" />
                <path d="M220 42L212.932 50H0V0H220V42Z" fill="none" stroke="var(--accent)" strokeOpacity="0.25" />
                <path d="M205 49.5H213L219.5 42V36" fill="none" stroke="var(--accent)" />
                <path d="M212 0.5H219.5V7" fill="none" stroke="var(--accent)" />
                <path d="M8 0.5H0.5V7" fill="none" stroke="var(--accent)" />
                <path d="M7.5 49.5H0.5V42.5" fill="none" stroke="var(--accent)" />
              </svg>
              <span className="hero-profile-label">view profile</span>
              <svg className="hero-profile-arrow" viewBox="0 0 13.7071 10.7071" fill="none" aria-hidden="true">
                <path d="M0 5.35355H13M8 10.3536L13 5.35355L8 0.353553" />
              </svg>
            </Link>

            <ul className="hero-socials">
              <li><a href="https://instagram.com" target="_blank" rel="noopener noreferrer">inst</a></li>
              <li><a href="https://x.com" target="_blank" rel="noopener noreferrer">x</a></li>
              <li><a href="https://youtube.com" target="_blank" rel="noopener noreferrer">youtube</a></li>
            </ul>
          </div>
        </div>
      </section>

      <MobileNavSheet open={sheetOpen} onClose={() => setSheetOpen(false)} activePath="/" />

      {trailerOpen && (
        <div
          className="g1-modal-center"
          role="dialog"
          aria-modal="true"
          aria-label="GRIDO1 012 Launch Film Briefing"
          onClick={() => setTrailerOpen(false)}
        >
          <div className="g1-modal-box" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span className="g1-eyebrow">GRIDO1 RACING SYSTEMS // FILM 01:26</span>
              <button
                type="button"
                onClick={() => setTrailerOpen(false)}
                style={{ fontSize: "1rem", color: "var(--accent)" }}
                aria-label="Close trailer modal"
              >
                [ CLOSE ]
              </button>
            </div>
            <h2 className="g1-h2" style={{ marginTop: "0.75rem" }}>
              ROOKIE SEASON 2026: FROM BOLOGNA TO BRACKLEY
            </h2>
            <p style={{ marginTop: "1rem", color: "var(--foreground-on-dark-muted)", lineHeight: 1.45, fontSize: "0.9rem" }}>
              Shot across winter running in Silverstone, Imola shakedown laps, and Round 13 race prep. Explore the live W17 aerodynamic telemetry or enter Garage 012 for the interactive 3D Bell HP77 shell breakdown.
            </p>
            <div className="g1-grid-2" style={{ marginTop: "1.5rem" }}>
              <div className="g1-card" style={{ borderColor: "var(--border-on-dark)", background: "var(--surface-black)" }}>
                <div className="g1-eyebrow">TELEMETRY PEAK</div>
                <div className="g1-stat-num" style={{ marginTop: "0.5rem" }}>349 KPH</div>
                <div style={{ fontSize: "0.75rem", color: "var(--foreground-on-dark-muted)", marginTop: "0.35rem" }}>
                  KEMMEL STRAIGHT SIMULATION TRIM
                </div>
              </div>
              <div className="g1-card" style={{ borderColor: "var(--border-on-dark)", background: "var(--surface-black)" }}>
                <div className="g1-eyebrow">CHAMBER STATUS</div>
                <div className="g1-stat-num" style={{ marginTop: "0.5rem", color: "var(--accent)" }}>P1</div>
                <div style={{ fontSize: "0.75rem", color: "var(--foreground-on-dark-muted)", marginTop: "0.35rem" }}>
                  118 PTS ENTERING ROUND 13
                </div>
              </div>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem", marginTop: "1.5rem" }}>
              <Link href="/garage" className="g1-btn" onClick={() => setTrailerOpen(false)}>
                OPEN 3D GARAGE →
              </Link>
              <Link href="/driver" className="g1-chip" onClick={() => setTrailerOpen(false)}>
                DRIVER DOSSIER
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
