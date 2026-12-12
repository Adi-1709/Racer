import React, { Suspense } from "react";
import { SeasonConsoleClient } from "@/components/routes/SeasonConsoleClient";

export const metadata = {
  title: "SEASON TELEMETRY 2026 // GRIDO1 — Kimi Antonelli",
};

export default function SeasonPage() {
  return (
    <Suspense fallback={<div className="g1-page g1-page--dark" />}>
      <SeasonConsoleClient />
    </Suspense>
  );
}
