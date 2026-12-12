"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { assetUrl, reportAssetFailure } from "@/lib/assets";
import { attachContourCanvas } from "@/lib/contours";
import {
  attachTextReveal,
  createRevealController,
  createScrollTrigger,
  SPRING_CONFIGS,
} from "@/lib/motion";

const FOOTER_LINKS = [
  { href: "/driver", label: "driver" },
  { href: "/season", label: "season" },
  { href: "/journal", label: "journal" },
  { href: "/next-race", label: "next race" },
  { href: "/store", label: "store" },
];

export function FooterSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const contourRef = useRef<HTMLCanvasElement>(null);
  const figParallaxRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const line0Ref = useRef<HTMLSpanElement>(null);
  const line1Ref = useRef<HTMLSpanElement>(null);
  const dotRef = useRef<HTMLSpanElement>(null);
  const navRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const copyRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLAnchorElement>(null);
  const socialsRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const logoMaskUrl = assetUrl("footer/logo-mask.png");
    if (logoRef.current) {
      logoRef.current.style.webkitMaskImage = `url("${logoMaskUrl}")`;
      logoRef.current.style.maskImage = `url("${logoMaskUrl}")`;
    }
    const probe = new Image();
    probe.crossOrigin = "anonymous";
    probe.onerror = () => reportAssetFailure(logoMaskUrl);
    probe.src = logoMaskUrl;

    const section = sectionRef.current;
    const contour = contourRef.current;
    const figParallax = figParallaxRef.current;
    if (!section || !contour || !figParallax) return;

    const unsubContour = attachContourCanvas(contour, "--footer-contour");
    const stFig = createScrollTrigger({
      element: section,
      start: "top_bottom",
      end: "bottom_bottom",
      scrub: true,
      from: "4.1667cqw",
      to: "0cqw",
      onValue: (val) => {
        figParallax.style.transform = `translate3d(0, ${val}, 0)`;
      },
    });

    const logoCtrl = logoRef.current
      ? createRevealController(logoRef.current, { fromY: null, config: SPRING_CONFIGS.REVEAL, mode: "forward" })
      : null;
    const fLine0 = line0Ref.current ? attachTextReveal(line0Ref.current) : null;
    const fLine1 = line1Ref.current ? attachTextReveal(line1Ref.current) : null;
    const fDot = dotRef.current
      ? createRevealController(dotRef.current, { fromY: null, config: SPRING_CONFIGS.REVEAL, mode: "forward" })
      : null;
    const fNavs = navRefs.current.map((el) => (el ? attachTextReveal(el) : null));
    const copyCtrl = copyRef.current
      ? createRevealController(copyRef.current, { fromY: "0.75rem", config: SPRING_CONFIGS.REVEAL, mode: "forward" })
      : null;
    const ctaCtrl = ctaRef.current
      ? createRevealController(ctaRef.current, { fromY: "0.75rem", config: SPRING_CONFIGS.REVEAL, mode: "forward" })
      : null;
    const socialsCtrl = socialsRef.current
      ? createRevealController(socialsRef.current, { fromY: "0.75rem", config: SPRING_CONFIGS.REVEAL, mode: "forward" })
      : null;

    const NAV_DELAY = 260;
    const NAV_STAGGER = 80;
    const FOOT_DELAY = 640;

    const footerIO = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const active = entry.isIntersecting;
          logoCtrl?.setActive(active, 120);
          fLine0?.setActive(active, 0);
          fLine1?.setActive(active, 130);
          fDot?.setActive(active, 240);
          fNavs.forEach((n, i) => n?.setActive(active, NAV_DELAY + i * NAV_STAGGER));
          copyCtrl?.setActive(active, FOOT_DELAY);
          ctaCtrl?.setActive(active, FOOT_DELAY + 80);
          socialsCtrl?.setActive(active, FOOT_DELAY + 160);
        }
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    footerIO.observe(section);

    return () => {
      unsubContour();
      stFig.destroy();
      footerIO.disconnect();
      logoCtrl?.destroy();
      fLine0?.destroy();
      fLine1?.destroy();
      fDot?.destroy();
      fNavs.forEach((n) => n?.destroy());
      copyCtrl?.destroy();
      ctaCtrl?.destroy();
      socialsCtrl?.destroy();
    };
  }, []);

  const bodySrc = assetUrl("footer/body.webp");
  const helmetSrc = assetUrl("footer/helmet.webp");

  return (
    <section ref={sectionRef} data-footer aria-label="Keep pushing forward">
      <div className="footer-panel">
        <canvas className="contour-canvas" ref={contourRef} aria-hidden="true" />
      </div>

      <div className="footer-figure" aria-hidden="true">
        <div className="footer-figure-parallax" ref={figParallaxRef}>
          <img
            src={bodySrc}
            crossOrigin="anonymous"
            decoding="async"
            width={1536}
            height={1024}
            className="footer-body-img"
            alt=""
            aria-hidden="true"
            onError={() => reportAssetFailure(bodySrc)}
          />
          <img
            src={helmetSrc}
            crossOrigin="anonymous"
            decoding="async"
            width={1536}
            height={1024}
            className="footer-helmet-img"
            alt="Kimi Antonelli's helmet"
            onError={() => reportAssetFailure(helmetSrc)}
          />
        </div>
      </div>

      <div className="footer-logo" ref={logoRef} role="img" aria-label="GRID01 Racing Systems" />

      <h2 className="footer-heading">
        <span
          className="footer-heading-line"
          ref={line0Ref}
          data-text-reveal="words"
          data-stagger="110"
          data-config="REVEAL"
          data-mode="forward"
        >
          keep pushing
        </span>
        <span className="footer-heading-line">
          <span
            ref={line1Ref}
            data-text-reveal="words"
            data-stagger="110"
            data-config="REVEAL"
            data-mode="forward"
          >
            forward
          </span>
          <span style={{ color: "var(--foreground-on-dark)" }} ref={dotRef} aria-hidden="true">.</span>
        </span>
      </h2>

      <nav className="footer-nav" aria-label="Footer">
        {FOOTER_LINKS.map((item, idx) => (
          <Link key={item.href} href={item.href} className="footer-nav-link">
            <span
              ref={(el) => {
                navRefs.current[idx] = el;
              }}
              data-text-reveal="letters"
              data-stagger="22"
              data-config="ROW"
              data-gap="0.2"
              data-mode="forward"
            >
              {item.label}
            </span>
            <svg className="footer-nav-arrow" viewBox="0 0 13.71 10.71" fill="none" aria-hidden="true">
              <path d="M0 5.35H13M8 10.35L13 5.35L8 0.35" />
            </svg>
          </Link>
        ))}
      </nav>

      <p className="footer-copy" ref={copyRef}>
        &copy; 2026 GRID01 Racing Systems. All rights reserved.
      </p>

      <Link href="/legal" className="footer-cta chamfer-cta" ref={ctaRef}>
        <svg className="chamfer-cta-svg" viewBox="0 0 275 50" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0.5 0.5H274.5V41.165L266.165 49.5H0.5Z" fill="none" />
          <path className="cta-flood" d="M0.5 0.5H274.5V41.165L266.165 49.5H0.5Z" fill="var(--accent)" />
          <path d="M0.5 0.5H274.5V41.165L266.165 49.5H0.5Z" fill="none" stroke="var(--accent)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        </svg>
        <span className="footer-cta-inner">
          <span className="chamfer-cta-label">legal documents</span>
          <svg className="footer-cta-arrow" viewBox="0 0 13.71 10.71" fill="none" aria-hidden="true">
            <path d="M0 5.35H13M8 10.35L13 5.35L8 0.35" />
          </svg>
        </span>
      </Link>

      <ul className="footer-socials" ref={socialsRef}>
        <li><a href="https://instagram.com" target="_blank" rel="noopener noreferrer">inst</a></li>
        <li><a href="https://x.com" target="_blank" rel="noopener noreferrer">x</a></li>
        <li><a href="https://youtube.com" target="_blank" rel="noopener noreferrer">youtube</a></li>
      </ul>
    </section>
  );
}
