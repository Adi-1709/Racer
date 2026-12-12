"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { getAssetFailures, subscribeAssetFailures } from "@/lib/assets";
import {
  destroyGlobalSmoothScroll,
  initGlobalSmoothScroll,
  resetSmoothScrollPosition,
} from "@/lib/motion";

export function AssetErrorBanner() {
  const [failures, setFailures] = useState<string[]>([]);

  useEffect(() => {
    setFailures(getAssetFailures());
    return subscribeAssetFailures(() => setFailures(getAssetFailures()));
  }, []);

  if (failures.length === 0) return null;

  return (
    <div id="asset-error-banner" className="is-visible" role="alert">
      {failures.map((item) => (
        <div key={item}>Failed to load asset: {item}</div>
      ))}
    </div>
  );
}

export function GlobalScaleSync() {
  const pathname = usePathname();

  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    initGlobalSmoothScroll();

    const syncRootSize = () => {
      if (window.innerWidth > 1920) {
        document.documentElement.style.fontSize = `${16 * (window.innerWidth / 1920)}px`;
      } else {
        document.documentElement.style.fontSize = "";
      }
    };
    syncRootSize();
    window.addEventListener("resize", syncRootSize, { passive: true });
    return () => {
      window.removeEventListener("resize", syncRootSize);
      document.documentElement.style.fontSize = "";
      destroyGlobalSmoothScroll();
    };
  }, []);

  useEffect(() => {
    resetSmoothScrollPosition();
  }, [pathname]);

  return null;
}
