import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, CheckCircle2, Sparkles, X } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import {
  createRadialGlowTexture,
  createStudioEnvironment,
  detectSoftwareWebGL,
  disposeSceneResources,
  getDevicePerformanceTier,
  scheduleAfterDraw,
  supportsWebGL,
  usePrefersReducedMotion,
} from "@/lib/three-utils";

const _dummy = new THREE.Object3D();

interface CinematicStageProps {
  mode: "welcome" | "studio";
  exiting: boolean;
}

function CinematicThreeStage({ mode, exiting }: CinematicStageProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const exitingRef = useRef(exiting);
  exitingRef.current = exiting;

  const modeRef = useRef(mode);
  modeRef.current = mode;

  const reducedMotion = usePrefersReducedMotion();
  const reducedMotionRef = useRef(reducedMotion);
  reducedMotionRef.current = reducedMotion;

  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    if (!supportsWebGL()) {
      setWebglUnavailable(true);
      return;
    }

    const isSoftwareGl = detectSoftwareWebGL();
    const tier = getDevicePerformanceTier();

    const width = window.innerWidth;
    const height = window.innerHeight;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl && tier !== "low",
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, tier === "high" ? 2 : 1.35)
    );
    renderer.setSize(width, height);
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x020503, 0.055);
    scene.environment = createStudioEnvironment(renderer);

    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 60);
    camera.position.set(0, 0, 11.5);

    // 3-Point Studio Lighting
    const hemi = new THREE.HemisphereLight(0xa7f3d0, 0x041d0e, 0.85);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(5, 7, 8);
    scene.add(keyLight);

    const rimEmerald = new THREE.PointLight(0x22c55e, 24, 28, 1.4);
    rimEmerald.position.set(-5, 2, 3);
    scene.add(rimEmerald);

    const rimGold = new THREE.PointLight(0x34d399, 18, 26, 1.4);
    rimGold.position.set(5, -2, 4);
    scene.add(rimGold);

    // Portal Group (Composite 6-part 3D Gateway)
    const portalGroup = new THREE.Group();
    scene.add(portalGroup);

    const outerRingGeo = new THREE.TorusGeometry(3.5, 0.045, 16, tier === "low" ? 64 : 112);
    const outerRingMat = new THREE.MeshPhysicalMaterial({
      color: 0x4ade80,
      emissive: 0x22c55e,
      emissiveIntensity: 0.95,
      metalness: 0.9,
      roughness: 0.15,
      clearcoat: 1.0,
    });
    const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
    portalGroup.add(outerRing);

    const midRingGeo = new THREE.TorusGeometry(2.9, 0.025, 12, tier === "low" ? 56 : 96);
    const midRingMat = new THREE.MeshStandardMaterial({
      color: 0xa7f3d0,
      emissive: 0x10b981,
      emissiveIntensity: 0.75,
      metalness: 0.65,
      roughness: 0.42,
    });
    const midRing = new THREE.Mesh(midRingGeo, midRingMat);
    midRing.rotation.x = Math.PI * 0.25;
    portalGroup.add(midRing);

    const innerRingGeo = new THREE.TorusGeometry(2.2, 0.02, 10, tier === "low" ? 48 : 84);
    const innerRingMat = new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      emissive: 0x16a34a,
      emissiveIntensity: 0.85,
      metalness: 0.8,
      roughness: 0.25,
    });
    const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
    innerRing.rotation.y = Math.PI * 0.3;
    portalGroup.add(innerRing);

    // Central Geometric Core
    const coreGeo = new THREE.DodecahedronGeometry(0.95, 0);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0x052e16,
      metalness: 0.95,
      roughness: 0.12,
      clearcoat: 1.0,
      emissive: 0x22c55e,
      emissiveIntensity: 0.35,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    coreMesh.position.z = -1.6;
    portalGroup.add(coreMesh);

    const coreCageGeo = new THREE.EdgesGeometry(new THREE.DodecahedronGeometry(1.22, 0), 5);
    const coreCageMat = new THREE.LineBasicMaterial({
      color: 0x4ade80,
      transparent: true,
      opacity: 0.5,
    });
    const coreCage = new THREE.LineSegments(coreCageGeo, coreCageMat);
    coreCage.position.z = -1.6;
    portalGroup.add(coreCage);

    // Orbiting Geometric Shards (InstancedMesh)
    const shardCount = tier === "high" ? 32 : tier === "medium" ? 20 : 12;
    const shardGeo = new THREE.TetrahedronGeometry(0.16, 0);
    const shardMat = new THREE.MeshStandardMaterial({
      color: 0x4ade80,
      emissive: 0x22c55e,
      emissiveIntensity: 0.65,
      metalness: 0.85,
      roughness: 0.2,
    });
    const shards = new THREE.InstancedMesh(shardGeo, shardMat, shardCount);
    shards.frustumCulled = false;

    const shardOrbit = Array.from({ length: shardCount }, (_, i) => ({
      radius: 3.1 + (i % 4) * 0.95,
      angle: (i / shardCount) * Math.PI * 2,
      yOffset: ((i % 5) - 2) * 0.75,
      speed: 0.32 + (i % 4) * 0.12,
      scale: 0.65 + (i % 3) * 0.35,
    }));
    scene.add(shards);

    // Cinematic Particle Burst
    const pCount = tier === "high" ? 280 : tier === "medium" ? 160 : 80;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(pCount * 3);
    const pColors = new Float32Array(pCount * 3);
    const c1 = new THREE.Color(0x22c55e);
    const c2 = new THREE.Color(0xa7f3d0);

    for (let i = 0; i < pCount; i++) {
      const r = 1.5 + Math.random() * 9.5;
      const theta = Math.random() * Math.PI * 2;
      pPos[i * 3] = Math.cos(theta) * r;
      pPos[i * 3 + 1] = (Math.random() - 0.5) * 10;
      pPos[i * 3 + 2] = Math.sin(theta) * r - 2;

      const c = i % 2 === 0 ? c1 : c2;
      pColors[i * 3] = c.r;
      pColors[i * 3 + 1] = c.g;
      pColors[i * 3 + 2] = c.b;
    }

    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    pGeo.setAttribute("color", new THREE.BufferAttribute(pColors, 3));

    const pTex = createRadialGlowTexture("rgba(255,255,255,1)", "rgba(34,197,94,0.65)");
    const pMat = new THREE.PointsMaterial({
      size: 0.16,
      map: pTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const particlePoints = new THREE.Points(pGeo, pMat);
    scene.add(particlePoints);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const pointer = { x: 0, y: 0 };
    const onPointerMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    const clock = new THREE.Clock();
    let elapsed = 0;
    let frameId = 0;
    const timerRef = { current: 0 };
    let disposed = false;

    const renderFrame = (dt: number) => {
      elapsed += dt;

      const targetZ = exitingRef.current
        ? 4.2
        : modeRef.current === "studio"
        ? 9.2 - Math.min(elapsed * 0.4, 1.4)
        : 10.6;

      camera.position.x = THREE.MathUtils.damp(camera.position.x, pointer.x * 1.1, 4, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, pointer.y * 0.75, 4, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, targetZ, 3.2, dt);
      camera.lookAt(0, 0, -1);

      const speedMult = exitingRef.current ? 3.2 : 1;

      portalGroup.rotation.y = THREE.MathUtils.damp(
        portalGroup.rotation.y,
        pointer.x * 0.35 + (modeRef.current === "studio" ? elapsed * 0.12 : 0),
        4,
        dt
      );
      portalGroup.rotation.x = THREE.MathUtils.damp(
        portalGroup.rotation.x,
        -pointer.y * 0.25,
        4,
        dt
      );

      outerRing.rotation.z += dt * 0.35 * speedMult;
      midRing.rotation.y += dt * 0.55 * speedMult;
      midRing.rotation.x += dt * 0.2 * speedMult;
      innerRing.rotation.x -= dt * 0.65 * speedMult;
      innerRing.rotation.z += dt * 0.4 * speedMult;

      coreMesh.rotation.y += dt * 0.5 * speedMult;
      coreMesh.rotation.x += dt * 0.25 * speedMult;
      coreCage.rotation.y -= dt * 0.38 * speedMult;
      coreCage.rotation.z += dt * 0.22 * speedMult;

      for (let i = 0; i < shardCount; i++) {
        const s = shardOrbit[i];
        const a = s.angle + elapsed * s.speed * speedMult;
        _dummy.position.set(
          Math.cos(a) * s.radius,
          s.yOffset + Math.sin(elapsed * 1.2 + i) * 0.32,
          Math.sin(a) * s.radius - 1.2
        );
        _dummy.rotation.set(elapsed * 0.9 + i, elapsed * 0.7, 0);
        _dummy.scale.setScalar(s.scale);
        _dummy.updateMatrix();
        shards.setMatrixAt(i, _dummy.matrix);
      }
      shards.instanceMatrix.needsUpdate = true;

      particlePoints.rotation.y = elapsed * 0.08 * speedMult;
      particlePoints.position.y = Math.sin(elapsed * 0.5) * 0.25;

      renderer.render(scene, camera);
    };

    renderFrame(0.016);

    const tick = () => {
      if (disposed) return;
      if (document.hidden || reducedMotionRef.current) {
        clock.getDelta();
        timerRef.current = window.setTimeout(tick, 200);
        return;
      }
      const dt = Math.min(clock.getDelta(), 0.05);
      renderFrame(dt);

      if (isSoftwareGl) {
        scheduleAfterDraw(renderer, tick, timerRef);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (!reducedMotionRef.current) {
      if (isSoftwareGl) {
        scheduleAfterDraw(renderer, tick, timerRef);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(timerRef.current);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      disposeSceneResources(scene);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglUnavailable) {
    return (
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-black bg-gradient-mesh pointer-events-none"
      />
    );
  }

  return <div ref={mountRef} className="absolute inset-0 pointer-events-none" />;
}

export default function WelcomeExperience3D() {
  const {
    user,
    welcomeStage,
    userProfile,
    completeNewUserWelcome,
    completeHyStudioIntro,
    dismissReturningWelcome,
  } = useAuth();
  const reducedMotion = usePrefersReducedMotion();
  const [exitingWelcome, setExitingWelcome] = useState(false);
  const [exitingStudio, setExitingStudio] = useState(false);

  // Auto-advance Created by HY Studio intro after 3.2 seconds
  useEffect(() => {
    if (welcomeStage !== "hy_studio_intro") {
      setExitingStudio(false);
      return;
    }
    const fadeTimer = window.setTimeout(() => {
      setExitingStudio(true);
    }, 2900);
    const doneTimer = window.setTimeout(() => {
      completeHyStudioIntro();
    }, 3450);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, [welcomeStage, completeHyStudioIntro]);

  // Auto-dismiss returning welcome banner after 5 seconds
  useEffect(() => {
    if (welcomeStage !== "returning_welcome") return;
    const timer = window.setTimeout(() => {
      dismissReturningWelcome();
    }, 5200);
    return () => clearTimeout(timer);
  }, [welcomeStage, dismissReturningWelcome]);

  const handleStartJourney = () => {
    if (exitingWelcome) return;
    setExitingWelcome(true);
    window.setTimeout(() => {
      setExitingWelcome(false);
      completeNewUserWelcome();
    }, reducedMotion ? 150 : 650);
  };

  const handleSkipStudio = () => {
    setExitingStudio(true);
    window.setTimeout(() => {
      completeHyStudioIntro();
    }, 220);
  };

  const displayUsername =
    userProfile?.displayName ||
    user?.displayName ||
    (user?.email ? user.email.split("@")[0] : "");

  return (
    <AnimatePresence mode="wait">
      {/* 1. NEW USER 3D WELCOME SCREEN */}
      {welcomeStage === "new_user_welcome" && (
        <motion.div
          key="new-user-welcome-3d"
          initial={{ opacity: 0 }}
          animate={{ opacity: exitingWelcome ? 0 : 1, scale: exitingWelcome ? 1.06 : 1 }}
          exit={{ opacity: 0, scale: 1.08 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#020503] overflow-hidden p-4 sm:p-6"
          style={{ perspective: "1200px" }}
          dir="rtl"
        >
          <CinematicThreeStage mode="welcome" exiting={exitingWelcome} />

          {/* Dark radial vignette for high text legibility */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(2,5,3,0.45)_0%,rgba(2,5,3,0.88)_75%)] pointer-events-none"
          />

          {/* Glassmorphic 3D Welcome Card (no backdrop-filter over WebGL to avoid software GL stalls) */}
          <motion.div
            initial={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 40, rotateX: 16, scale: 0.92 }
            }
            animate={
              exitingWelcome
                ? { opacity: 0, y: -30, scale: 1.08, rotateX: -10 }
                : { opacity: 1, y: 0, rotateX: 0, scale: 1 }
            }
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 max-w-2xl w-full rounded-[2rem] border border-primary/35 bg-[rgba(7,12,9,0.84)] px-6 py-10 sm:px-12 sm:py-14 text-center shadow-[0_0_80px_rgba(34,197,94,0.22)]"
            style={{ transformStyle: "preserve-3d" }}
          >
            {/* Top specular hairline */}
            <div
              aria-hidden="true"
              className="absolute top-0 inset-x-10 h-px bg-gradient-to-r from-transparent via-primary/80 to-transparent"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.15, duration: 0.6 }}
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-primary mb-5"
            >
              <Sparkles className="w-4 h-4" />
              <span>HY ACADEMY</span>
            </motion.div>

            <motion.h1
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 24, rotateX: 20 }}
              animate={{ opacity: 1, y: 0, rotateX: 0 }}
              transition={{ delay: 0.28, duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
              className="text-3xl sm:text-5xl md:text-6xl font-display font-black text-white tracking-tight mb-6 leading-tight"
              style={{
                textShadow: "0 10px 30px rgba(34, 197, 94, 0.3)",
                textWrap: "balance",
              }}
            >
              مرحبًا بك في مجتمعنا!
            </motion.h1>

            <motion.p
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45, duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
              className="text-base sm:text-xl text-zinc-200 leading-relaxed max-w-xl mx-auto mb-10 font-medium"
            >
              يسعدنا انضمامك إلى{" "}
              <span className="text-primary font-extrabold">HY ACADEMY</span>، استعد
              لتجربة جديدة مليئة بالتعلم والتطوير والإبداع.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.62, duration: 0.6 }}
              className="flex justify-center"
            >
              <motion.button
                type="button"
                onClick={handleStartJourney}
                whileHover={reducedMotion ? undefined : { scale: 1.05, y: -2 }}
                whileTap={reducedMotion ? undefined : { scale: 0.97 }}
                className="group relative inline-flex items-center justify-center gap-3 min-h-[52px] px-10 py-3.5 rounded-full bg-primary text-black font-black text-base sm:text-lg shadow-[0_12px_35px_rgba(34,197,94,0.4)] hover:shadow-[0_16px_45px_rgba(34,197,94,0.6)] transition-all duration-300 overflow-hidden cursor-pointer"
              >
                <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/35 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                <span className="relative z-10">ابدأ رحلتك</span>
                <ArrowLeft className="w-5 h-5 relative z-10 transition-transform duration-300 group-hover:-translate-x-1" />
              </motion.button>
            </motion.div>
          </motion.div>
        </motion.div>
      )}

      {/* 2. CREATED BY HY STUDIO 3D CINEMATIC SCREEN */}
      {welcomeStage === "hy_studio_intro" && (
        <motion.div
          key="hy-studio-intro-3d"
          initial={{ opacity: 0 }}
          animate={{ opacity: exitingStudio ? 0 : 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-[105] flex items-center justify-center bg-[#010302] overflow-hidden p-4"
          style={{ perspective: "1400px" }}
          dir="ltr"
        >
          <CinematicThreeStage mode="studio" exiting={exitingStudio} />

          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(2,5,3,0.35)_0%,rgba(0,0,0,0.9)_80%)] pointer-events-none"
          />

          {/* 3D Extruded Cinematic Typography */}
          <motion.div
            initial={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.72, rotateX: 28, rotateY: -12, z: -260 }
            }
            animate={
              exitingStudio
                ? { opacity: 0, scale: 1.12, z: 120 }
                : reducedMotion
                ? { opacity: 1 }
                : {
                    opacity: 1,
                    scale: 1,
                    rotateX: [6, -4, 2],
                    rotateY: [-8, 8, 0],
                    z: 0,
                  }
            }
            transition={{
              duration: exitingStudio ? 0.45 : 1.4,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="relative z-10 text-center select-none px-4"
            style={{ transformStyle: "preserve-3d" }}
          >
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: "160px", opacity: 1 }}
              transition={{ delay: 0.25, duration: 0.8 }}
              className="h-[2px] mx-auto mb-6 bg-gradient-to-r from-transparent via-primary to-transparent"
            />

            <div className="relative inline-block" style={{ transformStyle: "preserve-3d" }}>
              {/* Back 3D Extrusion Depth Layers */}
              <span
                aria-hidden="true"
                className="hidden sm:block absolute inset-0 text-3xl sm:text-5xl md:text-7xl font-black tracking-wider text-emerald-950/90 pointer-events-none"
                style={{ transform: "translateZ(-18px) translateY(6px)" }}
              >
                Created by HY Studio
              </span>
              <span
                aria-hidden="true"
                className="hidden sm:block absolute inset-0 text-3xl sm:text-5xl md:text-7xl font-black tracking-wider text-emerald-800/45 pointer-events-none"
                style={{ transform: "translateZ(-9px) translateY(3px)" }}
              >
                Created by HY Studio
              </span>

              {/* Primary Illuminated Front 3D Text */}
              <h2
                className="relative text-3xl sm:text-5xl md:text-7xl font-black tracking-wider text-white"
                style={{
                  transform: "translateZ(12px)",
                  textShadow:
                    "0 0 28px rgba(34, 197, 94, 0.55), 0 12px 32px rgba(0, 0, 0, 0.9)",
                }}
              >
                Created by{" "}
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary via-emerald-300 to-green-400">
                  HY Studio
                </span>
              </h2>
            </div>

            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: "160px", opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.8 }}
              className="h-[2px] mx-auto mt-6 bg-gradient-to-r from-transparent via-primary to-transparent"
            />
          </motion.div>

          {/* Optional Skip Button */}
          <button
            type="button"
            onClick={handleSkipStudio}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 z-20 px-5 py-2.5 rounded-full border border-white/15 bg-black/70 text-zinc-300 hover:text-white hover:border-primary/50 text-xs font-bold transition-all cursor-pointer"
            dir="rtl"
          >
            تخطي
          </button>
        </motion.div>
      )}

      {/* 3. RETURNING USER 3D FLOATING WELCOME */}
      {welcomeStage === "returning_welcome" && user && (
        <motion.div
          key="returning-user-welcome-3d"
          initial={
            reducedMotion
              ? { opacity: 0 }
              : { opacity: 0, y: -36, rotateX: 25, scale: 0.92 }
          }
          animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
          exit={
            reducedMotion
              ? { opacity: 0 }
              : { opacity: 0, y: -24, rotateX: -15, scale: 0.95 }
          }
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="fixed top-24 left-1/2 -translate-x-1/2 z-[90] w-[calc(100%-2rem)] max-w-lg pointer-events-auto"
          style={{ perspective: "1000px" }}
          dir="rtl"
        >
          <div
            className="relative overflow-hidden rounded-2xl border border-primary/40 bg-[rgba(9,14,11,0.92)] px-6 py-5 shadow-[0_20px_50px_rgba(0,0,0,0.75),0_0_35px_rgba(34,197,94,0.22)]"
            style={{ transformStyle: "preserve-3d" }}
          >
            {/* Floating ambient particles inside card */}
            {!reducedMotion && (
              <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden">
                <motion.div
                  animate={{ y: [0, -14, 0], opacity: [0.3, 0.8, 0.3] }}
                  transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute top-3 right-8 w-2 h-2 rounded-full bg-primary/70 blur-[1px]"
                />
                <motion.div
                  animate={{ y: [0, 12, 0], opacity: [0.2, 0.7, 0.2] }}
                  transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute bottom-3 left-14 w-1.5 h-1.5 rounded-full bg-emerald-300/70 blur-[1px]"
                />
                <div className="absolute top-0 inset-x-6 h-px bg-gradient-to-r from-transparent via-primary/70 to-transparent" />
              </div>
            )}

            <div className="relative z-10 flex items-center gap-4">
              {/* 3D Rotating Crest Emblem */}
              <motion.div
                animate={
                  reducedMotion
                    ? undefined
                    : { rotateY: [0, 360] }
                }
                transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
                className="w-12 h-12 shrink-0 rounded-xl bg-primary/15 border border-primary/40 flex items-center justify-center shadow-[0_0_20px_rgba(34,197,94,0.3)]"
                style={{ transformStyle: "preserve-3d" }}
              >
                <CheckCircle2 className="w-6 h-6 text-primary" />
              </motion.div>

              <div className="flex-1 min-w-0">
                <h3 className="text-base sm:text-lg font-black text-white truncate">
                  {displayUsername
                    ? `مرحبًا بعودتك من جديد، ${displayUsername}!`
                    : "مرحبًا بعودتك من جديد!"}
                </h3>
                <p className="text-xs sm:text-sm text-zinc-300 mt-0.5">
                  يسعدنا وجودك مجددًا في <span className="text-primary font-bold">HY ACADEMY</span>
                </p>
              </div>

              <button
                type="button"
                onClick={dismissReturningWelcome}
                aria-label="إغلاق"
                className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
