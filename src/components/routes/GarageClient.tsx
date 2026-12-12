"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ACESFilmicToneMapping,
  AmbientLight,
  Box3,
  BufferGeometry,
  Color,
  DirectionalLight,
  Group,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  ShaderMaterial,
  Texture,
  Vector3,
  WebGLRenderer,
} from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RGBELoader } from "three/addons/loaders/RGBELoader.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { assetUrl, DRACO_DECODER_PATH, reportAssetFailure } from "@/lib/assets";
import { HELMET_HOTSPOTS, STORE_PRODUCTS } from "@/lib/site-data";
import { useStore } from "@/lib/store-context";
import { BracketCorners } from "@/components/BracketPanel";
import { SubpageFooter, SubpageHeader } from "@/components/SubpageChrome";

type ViewMode = "STUDIO" | "WIREFRAME" | "XRAY";
type SubsystemKey = "AERO" | "PU" | "FLOOR" | "CHASSIS";

const SUBSYSTEMS: Record<
  SubsystemKey,
  {
    code: string;
    title: string;
    metrics: { k: string; v: string }[];
    detail: string;
  }
> = {
  AERO: {
    code: "SUB // 01 — ACTIVE AERO",
    title: "2026 X-MODE & Z-MODE WING PACKAGE",
    metrics: [
      { k: "FRONT FLAP SPAN", v: "1,800 MM" },
      { k: "DRAG DELTA (X-MODE)", v: "-31%" },
      { k: "ACTUATION CYCLE", v: "140 MS" },
    ],
    detail:
      "Front and rear multi-element flaps pivot in synchronized hydraulic actuators upon DRS gate detection to shed drag down long sectors while maximizing apex downforce under braking.",
  },
  PU: {
    code: "SUB // 02 — M17 E PERFORMANCE",
    title: "50/50 ICE + 350KW MGU-K HYBRID",
    metrics: [
      { k: "ELECTRICAL SPLIT", v: "350 KW" },
      { k: "SUSTAINABLE FUEL", v: "100% BIO" },
      { k: "MAX REGEN / LAP", v: "8.5 MJ" },
    ],
    detail:
      "1.6L V6 turbo paired with a 350kW high-voltage motor generator delivering instantaneous corner-exit torque deployment mapped specifically to Kimi's throttle trace.",
  },
  FLOOR: {
    code: "SUB // 03 — GROUND EFFECT",
    title: "VENTURI UNDERFLOOR & DIFFUSER",
    metrics: [
      { k: "RIDE HEIGHT TARGET", v: "14 MM" },
      { k: "AERO EFFICIENCY", v: "4.6 : 1" },
      { k: "DIFFUSER SEAL", v: "OUTWASH" },
    ],
    detail:
      "Reduced-wake underfloor tunnels maintain consistent center-of-pressure balance across kerbs in high-speed corners like Pouhon and Suzuka's Snake.",
  },
  CHASSIS: {
    code: "SUB // 04 — W17 MONOCOQUE",
    title: "LIGHTWEIGHT CARBON COMPOSITE CELL",
    metrics: [
      { k: "MIN RACE WEIGHT", v: "768 KG" },
      { k: "WHEELBASE", v: "3,400 MM" },
      { k: "BRAKE DISCS", v: "328 MM CARBON" },
    ],
    detail:
      "Shorter, narrower 2026 chassis dimensions yield crisper change-of-direction agility paired with 6-piston billet calipers engineered for high-deceleration hairpins.",
  },
};

const HOTSPOT_CAMERA: Record<string, [number, number, number]> = {
  shell: [0.6, 1.05, 2.35],
  visor: [0.15, 0.22, 2.45],
  aero: [-1.15, -0.15, 2.2],
  hans: [1.85, -0.1, 1.4],
};

export function GarageClient() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [viewMode, setViewMode] = useState<ViewMode>("STUDIO");
  const [autoSpin, setAutoSpin] = useState(true);
  const [activeHotspotId, setActiveHotspotId] = useState<string>("shell");
  const [loading3d, setLoading3d] = useState(true);
  const [subsystem, setSubsystem] = useState<SubsystemKey>("AERO");
  const { addItem } = useStore();

  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<PerspectiveCamera | null>(null);
  const shellMatsRef = useRef<MeshStandardMaterial[]>([]);
  const wireMeshRef = useRef<Mesh | null>(null);
  const wireUniformsRef = useRef<{
    uTime: { value: number };
    uOpacity: { value: number };
    uScan: { value: number };
  } | null>(null);
  const desiredCamPos = useRef<Vector3 | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const scene = new Scene();
    const camera = new PerspectiveCamera(36, 1, 0.1, 50);
    camera.position.set(0.6, 0.75, 2.5);
    cameraRef.current = camera;

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch {
      setLoading3d(false);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const ambient = new AmbientLight(0xffffff, 0.45);
    scene.add(ambient);
    const key = new DirectionalLight(0x02d2e3, 1.3);
    key.position.set(3, 4, 2);
    scene.add(key);

    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 1.55;
    controls.maxDistance = 4.2;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 1.35;
    controlsRef.current = controls;

    const helmetPivot = new Group();
    scene.add(helmetPivot);

    const resize = () => {
      const w = wrap.clientWidth || 640;
      const h = wrap.clientHeight || 480;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath(DRACO_DECODER_PATH);
    const gltfLoader = new GLTFLoader();
    gltfLoader.setDRACOLoader(dracoLoader);

    const hdrUrl = assetUrl("hero/scene/studio-light.hdr");
    const glbUrl = assetUrl("hero/scene/helmet3.glb");

    let disposed = false;

    Promise.all([
      new RGBELoader().loadAsync(hdrUrl).catch((err) => {
        reportAssetFailure(hdrUrl);
        throw err;
      }),
      gltfLoader.loadAsync(glbUrl).catch((err) => {
        reportAssetFailure(glbUrl);
        throw err;
      }),
    ])
      .then(([env, gltf]) => {
        if (disposed) return;

        const pmrem = new PMREMGenerator(renderer);
        scene.environment = pmrem.fromEquirectangular(env).texture;
        env.dispose();
        pmrem.dispose();

        const root = gltf.scene;
        const mats: MeshStandardMaterial[] = [];
        root.traverse((obj: Object3D) => {
          const m = obj as Mesh;
          if (!m.isMesh) return;
          const mat = m.material as MeshStandardMaterial;
          mat.transparent = true;
          mat.opacity = 1;
          mat.envMapIntensity = 1.45;
          mats.push(mat);
        });
        shellMatsRef.current = mats;

        const bounds = new Box3().setFromObject(root);
        const size = bounds.getSize(new Vector3());
        const scale = 1.35 / Math.max(size.y, 0.001);
        root.scale.setScalar(scale);
        bounds.setFromObject(root);
        const center = bounds.getCenter(new Vector3());
        root.position.sub(center);
        helmetPivot.add(root);
        helmetPivot.updateMatrixWorld(true);

        // Merged wireframe scan mesh
        const geos: BufferGeometry[] = [];
        const inv = helmetPivot.matrixWorld.clone().invert();
        root.traverse((obj) => {
          const m = obj as Mesh;
          if (!m.isMesh || !m.geometry) return;
          const g = m.geometry.clone();
          g.applyMatrix4(new Matrix4().multiplyMatrices(inv, m.matrixWorld));
          for (const k of Object.keys(g.attributes)) {
            if (k !== "position") g.deleteAttribute(k);
          }
          geos.push(g);
        });
        if (geos.length > 0) {
          const merged = mergeGeometries(geos, false);
          geos.forEach((g) => g.dispose());
          if (merged) {
            merged.computeBoundingBox();
            const b = merged.boundingBox;
            const minY = b ? b.min.y : -0.7;
            const rangeY = b ? b.max.y - b.min.y : 1.4;
            const uniforms = {
              uTime: { value: 0 },
              uOpacity: { value: 0 },
              uScan: { value: 0 },
              uMinY: { value: minY },
              uRangeY: { value: rangeY },
              uColor: { value: new Color("#02d2e3") },
            };
            wireUniformsRef.current = uniforms;
            const wireMat = new ShaderMaterial({
              wireframe: true,
              transparent: true,
              depthWrite: false,
              uniforms,
              vertexShader: `
                varying float vH;
                uniform float uMinY;
                uniform float uRangeY;
                void main() {
                  vH = (position.y - uMinY) / max(uRangeY, 0.001);
                  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
              `,
              fragmentShader: `
                varying float vH;
                uniform float uTime;
                uniform float uOpacity;
                uniform float uScan;
                uniform vec3 uColor;
                void main() {
                  float sweep = fract(uTime * 0.45);
                  float d = abs(vH - sweep);
                  float pulse = exp(-d * d * 42.0);
                  float alpha = mix(uOpacity, max(uOpacity, pulse * 0.85), uScan);
                  gl_FragColor = vec4(uColor, alpha);
                }
              `,
            });
            const wire = new Mesh(merged, wireMat);
            wire.visible = false;
            wireMeshRef.current = wire;
            helmetPivot.add(wire);
          }
        }

        setLoading3d(false);
      })
      .catch(() => {
        setLoading3d(false);
      })
      .finally(() => {
        dracoLoader.dispose();
      });

    let raf = 0;
    let lastNow = 0;
    const animate = (now: number) => {
      raf = requestAnimationFrame(animate);
      if (document.visibilityState !== "visible") return;
      const dtMs = lastNow ? Math.min(50, Math.max(1, now - lastNow)) : 16.6667;
      lastNow = now;
      const dtFrames = dtMs / 16.6667;
      if (desiredCamPos.current) {
        const camAlpha = 1 - Math.pow(1 - 0.085, dtFrames);
        camera.position.lerp(desiredCamPos.current, camAlpha);
        if (camera.position.distanceTo(desiredCamPos.current) < 0.04) {
          desiredCamPos.current = null;
        }
      }
      if (wireUniformsRef.current) {
        wireUniformsRef.current.uTime.value = now * 0.001;
      }
      controls.update(dtMs * 0.001);
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      controls.dispose();
      scene.traverse((obj) => {
        const m = obj as Mesh;
        if (m.geometry) m.geometry.dispose();
        const mats = Array.isArray(m.material) ? m.material : [m.material];
        mats.forEach((mat) => {
          if (!mat) return;
          Object.values(mat).forEach((v) => {
            if (v instanceof Texture) v.dispose();
          });
          mat.dispose();
        });
      });
      renderer.dispose();
    };
  }, []);

  // Sync render mode & autoSpin with live scene
  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoSpin;
    }
  }, [autoSpin]);

  useEffect(() => {
    const mats = shellMatsRef.current;
    const wire = wireMeshRef.current;
    const u = wireUniformsRef.current;
    if (viewMode === "STUDIO") {
      mats.forEach((m) => {
        m.opacity = 1;
        m.depthWrite = true;
      });
      if (wire) wire.visible = false;
    } else if (viewMode === "WIREFRAME") {
      mats.forEach((m) => {
        m.opacity = 0.22;
        m.depthWrite = false;
      });
      if (wire && u) {
        wire.visible = true;
        u.uOpacity.value = 0.35;
        u.uScan.value = 0;
      }
    } else {
      mats.forEach((m) => {
        m.opacity = 0.06;
        m.depthWrite = false;
      });
      if (wire && u) {
        wire.visible = true;
        u.uOpacity.value = 0.14;
        u.uScan.value = 1;
      }
    }
  }, [viewMode, loading3d]);

  const handleSelectHotspot = (id: string) => {
    setActiveHotspotId(id);
    const coords = HOTSPOT_CAMERA[id];
    if (coords) {
      desiredCamPos.current = new Vector3(...coords);
    }
  };

  const activeHotspot =
    HELMET_HOTSPOTS.find((h) => h.id === activeHotspotId) || HELMET_HOTSPOTS[0];
  const activeSub = SUBSYSTEMS[subsystem];
  const helmetReplica = STORE_PRODUCTS[0];

  return (
    <div className="g1-page g1-page--dark">
      <SubpageHeader dark />
      <main className="g1-shell">
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: "1rem" }}>
          <div>
            <span className="g1-eyebrow">GARAGE_012 // 3D HELMET &amp; W17 SPEC VIEWER</span>
            <h1 className="g1-h1" style={{ color: "var(--accent)" }}>
              GARAGE<span style={{ color: "var(--foreground-on-dark)" }}>.</span>
            </h1>
            <p className="g1-lead">
              Orbit the Draco-compressed Bell HP77 carbon-gold helmet in real time, switch wireframe &amp; X-ray shaders, and inspect Mercedes-AMG W17 technical subsystems.
            </p>
          </div>
          <button
            type="button"
            className="g1-btn"
            onClick={() =>
              addItem({
                slug: helmetReplica.slug,
                name: helmetReplica.name,
                category: helmetReplica.category,
                price: helmetReplica.price,
                size: helmetReplica.sizes[0],
                edition: helmetReplica.editions[0],
                accentCode: helmetReplica.accentCode,
              })
            }
          >
            RESERVE 1:2 HELMET REPLICA — €{helmetReplica.price} +
          </button>
        </div>

        {/* Interactive 3D Viewport + Hotspot Panel */}
        <div
          style={{
            display: "grid",
            gap: "1.5rem",
            gridTemplateColumns: "repeat(auto-fit, minmax(310px, 1fr))",
            marginTop: "2rem",
          }}
        >
          {/* Canvas Viewport */}
          <div
            className="bracket-panel"
            style={{
              background: "radial-gradient(circle at 50% 45%, #192029 0%, #090a0b 75%)",
              border: "1px solid var(--border-on-dark)",
              padding: "1rem",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <BracketCorners stroke="var(--accent)" />
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "0.75rem", zIndex: 2 }}>
              <div className="g1-chip-row">
                {(["STUDIO", "WIREFRAME", "XRAY"] as ViewMode[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    className={`g1-chip${viewMode === m ? " is-active" : ""}`}
                    onClick={() => setViewMode(m)}
                  >
                    {m}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className={`g1-chip${autoSpin ? " is-active" : ""}`}
                onClick={() => setAutoSpin((v) => !v)}
              >
                {autoSpin ? "ORBIT: AUTO" : "ORBIT: MANUAL"}
              </button>
            </div>

            <div
              ref={wrapRef}
              style={{ position: "relative", width: "100%", height: "25rem", marginTop: "0.75rem" }}
            >
              <canvas
                ref={canvasRef}
                className="size-full"
                style={{ touchAction: "none", cursor: "grab" }}
                aria-label="Interactive 3D Helmet Viewport"
              />
              {loading3d && (
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    display: "grid",
                    placeItems: "center",
                    fontSize: "0.8rem",
                    color: "var(--accent)",
                    letterSpacing: "0.12em",
                  }}
                >
                  DECODING HELMET3.GLB + STUDIO HDRI...
                </div>
              )}
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.7rem", color: "var(--foreground-on-dark-muted)", marginTop: "0.5rem" }}>
              <span>DRAG TO ROTATE 360° &bull; SCROLL TO ZOOM</span>
              <span>MODEL: HP77 // 37.8K TRIS</span>
            </div>
          </div>

          {/* Hotspot Inspector */}
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div className="g1-chip-row">
              {HELMET_HOTSPOTS.map((hs) => (
                <button
                  key={hs.id}
                  type="button"
                  className={`g1-chip${activeHotspotId === hs.id ? " is-active" : ""}`}
                  onClick={() => handleSelectHotspot(hs.id)}
                >
                  {hs.code}
                </button>
              ))}
            </div>

            <div className="bracket-panel g1-card" style={{ padding: "1.75rem", color: "var(--foreground-on-dark)", flex: 1 }}>
              <BracketCorners stroke="var(--accent)" />
              <div className="g1-eyebrow">{activeHotspot.code}</div>
              <h2 className="g1-h2" style={{ marginTop: "0.5rem", fontSize: "1.85rem" }}>
                {activeHotspot.title}
              </h2>
              <div style={{ fontSize: "0.78rem", color: "var(--foreground-on-dark-muted)", marginTop: "0.25rem" }}>
                {activeHotspot.subtitle}
              </div>

              <div className="g1-divider" style={{ margin: "1.25rem 0" }} />

              <p style={{ fontSize: "0.88rem", lineHeight: 1.5, color: "var(--foreground-on-dark)" }}>
                {activeHotspot.description}
              </p>

              <ul style={{ display: "flex", flexDirection: "column", gap: "0.55rem", marginTop: "1.25rem" }}>
                {activeHotspot.specs.map((sp) => (
                  <li
                    key={sp}
                    style={{
                      padding: "0.6rem 0.85rem",
                      border: "1px solid var(--border-on-dark)",
                      background: "var(--surface-black)",
                      fontSize: "0.75rem",
                      fontWeight: 700,
                      color: "var(--accent)",
                    }}
                  >
                    &mdash; {sp}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="g1-divider" />

        {/* W17 Subsystems Technical Matrix */}
        <section aria-label="Mercedes-AMG W17 Technical Subsystems">
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: "1rem" }}>
            <div>
              <span className="g1-eyebrow">2026 TECHNICAL ARCHITECTURE // MERCEDES-AMG W17</span>
              <h2 className="g1-h2" style={{ marginTop: "0.35rem" }}>CAR &amp; POWER UNIT SPECS</h2>
            </div>
            <div className="g1-chip-row">
              {(["AERO", "PU", "FLOOR", "CHASSIS"] as SubsystemKey[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  className={`g1-chip${subsystem === k ? " is-active" : ""}`}
                  onClick={() => setSubsystem(k)}
                >
                  {k}
                </button>
              ))}
            </div>
          </div>

          <div className="g1-card" style={{ marginTop: "1.25rem" }}>
            <div className="g1-eyebrow">{activeSub.code}</div>
            <h3 className="g1-h2" style={{ marginTop: "0.4rem", fontSize: "1.75rem" }}>{activeSub.title}</h3>
            <div className="g1-grid-3" style={{ marginTop: "1.25rem" }}>
              {activeSub.metrics.map((m) => (
                <div key={m.k} style={{ padding: "1rem", background: "var(--surface-black)", border: "1px solid var(--border-on-dark)" }}>
                  <div style={{ fontSize: "0.7rem", color: "var(--foreground-on-dark-muted)" }}>{m.k}</div>
                  <div className="g1-stat-num" style={{ marginTop: "0.35rem", color: "var(--accent)" }}>{m.v}</div>
                </div>
              ))}
            </div>
            <p style={{ marginTop: "1.25rem", fontSize: "0.86rem", color: "var(--foreground-on-dark-muted)", lineHeight: 1.5 }}>
              {activeSub.detail}
            </p>
          </div>
        </section>
      </main>
      <SubpageFooter />
    </div>
  );
}
