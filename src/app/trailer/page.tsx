import Link from "next/link";
import { assetUrl } from "@/lib/assets";
import { SubpageFooter, SubpageHeader } from "@/components/SubpageChrome";

export const metadata = {
  title: "WATCH TRAILER 01:26 // GRIDO1 — Kimi Antonelli",
};

export default function TrailerPage() {
  return (
    <div className="g1-page g1-page--dark">
      <SubpageHeader dark />
      <main className="g1-shell">
        <span className="g1-eyebrow">GRIDO1 FILM // RUNTIME 01:26</span>
        <h1 className="g1-h1" style={{ color: "var(--accent)" }}>
          SEASON LAUNCH FILM<span style={{ color: "var(--foreground-on-dark)" }}>.</span>
        </h1>
        <p className="g1-lead">
          From winter cold-track telemetry in Bologna to factory integration aboard the W17 at Silverstone and Spa-Francorchamps.
        </p>

        <div className="g1-card" style={{ marginTop: "2rem", padding: "2rem" }}>
          <img
            src={assetUrl("timeline/2026.webp")}
            crossOrigin="anonymous"
            alt="Mercedes-AMG W17 on track"
            style={{ width: "100%", maxHeight: "28rem", objectFit: "cover" }}
          />
          <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem", marginTop: "1.5rem" }}>
            <Link href="/garage" className="g1-btn">
              ENTER 3D GARAGE →
            </Link>
            <Link href="/driver" className="g1-chip">
              DRIVER DOSSIER
            </Link>
          </div>
        </div>
      </main>
      <SubpageFooter />
    </div>
  );
}
