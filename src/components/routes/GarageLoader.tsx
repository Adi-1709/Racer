"use client";

import dynamic from "next/dynamic";

const GarageClient = dynamic(
  () => import("./GarageClient").then((mod) => mod.GarageClient),
  {
    ssr: false,
    loading: () => (
      <div
        className="g1-page g1-page--dark"
        style={{ display: "grid", placeItems: "center", minHeight: "100lvh" }}
      >
        <div className="g1-eyebrow">INITIALIZING GARAGE_012 3D VIEWPORT...</div>
      </div>
    ),
  },
);

export function GarageLoader() {
  return <GarageClient />;
}
