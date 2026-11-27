import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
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

interface Scene3DBackgroundProps {
  paused?: boolean;
}

// Pre-allocated math helpers outside render loop (Zero GC)
const _dummy = new THREE.Object3D();

export default function Scene3DBackground({ paused = false }: Scene3DBackgroundProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  const reducedMotion = usePrefersReducedMotion();
  const reducedMotionRef = useRef(reducedMotion);
  reducedMotionRef.current = reducedMotion;

  const [fallbackActive, setFallbackActive] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    if (!supportsWebGL()) {
      setFallbackActive(true);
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
      setFallbackActive(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, tier === "high" ? 1.75 : 1.25)
    );
    renderer.setSize(width, height);
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x020403, 0.048);

    // Environment reflection for metallic/glass PBR surfaces
    scene.environment = createStudioEnvironment(renderer);

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 80);
    camera.position.set(0, 0.3, 12.5);

    // 3-Point Studio Lighting + Cool/Warm Contrast
    const hemiLight = new THREE.HemisphereLight(0x86efac, 0x052e16, 0.75);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xf0fdf4, 2.0);
    keyLight.position.set(6, 8, 7);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x22c55e, 18, 30, 1.5);
    rimLight.position.set(-6, 3, 2);
    scene.add(rimLight);

    const accentLight = new THREE.PointLight(0x10b981, 14, 26, 1.5);
    accentLight.position.set(6, -4, 3);
    scene.add(accentLight);

    // Composite 3D Hero Core Group (3-12 part hierarchy)
    const coreGroup = new THREE.Group();
    coreGroup.position.set(0, 0.2, -2.5);
    scene.add(coreGroup);

    // Part 1: Faceted dark titanium-emerald core
    const innerGeo = new THREE.IcosahedronGeometry(1.45, 0);
    const innerMat = new THREE.MeshPhysicalMaterial({
      color: 0x051a0f,
      metalness: 0.92,
      roughness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.12,
      emissive: 0x052e16,
      emissiveIntensity: 0.65,
    });
    const innerMesh = new THREE.Mesh(innerGeo, innerMat);
    coreGroup.add(innerMesh);

    // Part 2: Glowing neon inner energy crystal
    const energyGeo = new THREE.OctahedronGeometry(0.92, 0);
    const energyMat = new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      emissive: 0x22c55e,
      emissiveIntensity: 1.3,
      metalness: 0.3,
      roughness: 0.45,
      wireframe: true,
    });
    const energyMesh = new THREE.Mesh(energyGeo, energyMat);
    coreGroup.add(energyMesh);

    // Part 3: Geodesic wireframe outer cage
    const cageGeo = new THREE.IcosahedronGeometry(2.05, 1);
    const cageEdges = new THREE.EdgesGeometry(cageGeo, 10);
    cageGeo.dispose();
    const cageMat = new THREE.LineBasicMaterial({
      color: 0x22c55e,
      transparent: true,
      opacity: 0.38,
    });
    const cageLines = new THREE.LineSegments(cageEdges, cageMat);
    coreGroup.add(cageLines);

    // Parts 4, 5, 6: Three tilted orbital light rings with varied PBR finishes
    const ring1Geo = new THREE.TorusGeometry(2.85, 0.025, 12, tier === "low" ? 48 : 96);
    const ring1Mat = new THREE.MeshStandardMaterial({
      color: 0x4ade80,
      emissive: 0x22c55e,
      emissiveIntensity: 0.9,
      metalness: 0.85,
      roughness: 0.2,
    });
    const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
    ring1.rotation.x = Math.PI * 0.38;
    ring1.rotation.y = Math.PI * 0.12;
    coreGroup.add(ring1);

    const ring2Geo = new THREE.TorusGeometry(3.45, 0.018, 10, tier === "low" ? 48 : 96);
    const ring2Mat = new THREE.MeshStandardMaterial({
      color: 0x86efac,
      emissive: 0x10b981,
      emissiveIntensity: 0.6,
      metalness: 0.55,
      roughness: 0.48,
      transparent: true,
      opacity: 0.75,
    });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.x = -Math.PI * 0.32;
    ring2.rotation.z = Math.PI * 0.24;
    coreGroup.add(ring2);

    const ring3Geo = new THREE.TorusGeometry(4.1, 0.012, 8, tier === "low" ? 48 : 84);
    const ring3Mat = new THREE.MeshStandardMaterial({
      color: 0x34d399,
      emissive: 0x059669,
      emissiveIntensity: 0.45,
      metalness: 0.7,
      roughness: 0.35,
      transparent: true,
      opacity: 0.45,
    });
    const ring3 = new THREE.Mesh(ring3Geo, ring3Mat);
    ring3.rotation.y = Math.PI * 0.42;
    coreGroup.add(ring3);

    // Floating Satellite Geometric Polyhedra (InstancedMesh for single draw call)
    const shardCount = tier === "high" ? 36 : tier === "medium" ? 24 : 14;
    const shardGeo = new THREE.OctahedronGeometry(0.18, 0);
    const shardMat = new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      emissive: 0x15803d,
      emissiveIntensity: 0.55,
      metalness: 0.85,
      roughness: 0.22,
    });
    const shardInstanced = new THREE.InstancedMesh(shardGeo, shardMat, shardCount);
    shardInstanced.frustumCulled = false;

    const shardData: Array<{
      baseX: number;
      baseY: number;
      baseZ: number;
      speed: number;
      phase: number;
      scale: number;
    }> = [];

    for (let i = 0; i < shardCount; i++) {
      const angle = (i / shardCount) * Math.PI * 2 + (i % 3) * 0.7;
      const radius = 4.6 + (i % 5) * 1.45;
      const baseX = Math.cos(angle) * radius * (width < 768 ? 0.65 : 1.15);
      const baseY = ((i % 7) - 3) * 1.35 + Math.sin(i * 1.7) * 0.8;
      const baseZ = -4 - (i % 6) * 1.8;
      const scale = 0.65 + (i % 4) * 0.32;

      shardData.push({
        baseX,
        baseY,
        baseZ,
        speed: 0.35 + (i % 5) * 0.14,
        phase: i * 0.85,
        scale,
      });

      _dummy.position.set(baseX, baseY, baseZ);
      _dummy.rotation.set(i * 0.5, i * 0.8, 0);
      _dummy.scale.setScalar(scale);
      _dummy.updateMatrix();
      shardInstanced.setMatrixAt(i, _dummy.matrix);
    }
    shardInstanced.instanceMatrix.needsUpdate = true;
    shardInstanced.computeBoundingSphere();
    scene.add(shardInstanced);

    // Floating Luminous Particle Field (Points with procedural glow texture)
    const particleCount = tier === "high" ? 320 : tier === "medium" ? 180 : 90;
    const particleGeo = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    const particleColors = new Float32Array(particleCount * 3);

    const colorA = new THREE.Color(0x22c55e);
    const colorB = new THREE.Color(0x6ee7b7);
    const colorC = new THREE.Color(0x10b981);

    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = (Math.random() - 0.5) * 26;
      particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 18;
      particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 16 - 2;

      const c = i % 3 === 0 ? colorA : i % 3 === 1 ? colorB : colorC;
      particleColors[i * 3] = c.r;
      particleColors[i * 3 + 1] = c.g;
      particleColors[i * 3 + 2] = c.b;
    }

    particleGeo.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
    particleGeo.setAttribute("color", new THREE.BufferAttribute(particleColors, 3));

    const glowTexture = createRadialGlowTexture(
      "rgba(255, 255, 255, 1)",
      "rgba(34, 197, 94, 0.55)"
    );

    const particleMat = new THREE.PointsMaterial({
      size: tier === "low" ? 0.16 : 0.14,
      map: glowTexture,
      vertexColors: true,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Subtle Perspective Cyber Grid Floor at bottom depth
    const gridHelper = new THREE.GridHelper(44, 28, 0x22c55e, 0x092414);
    gridHelper.position.set(0, -5.2, -5);
    const gridMat = gridHelper.material as THREE.Material;
    gridMat.transparent = true;
    gridMat.opacity = 0.22;
    scene.add(gridHelper);

    // Pre-compile shaders on hardware GPUs
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Mouse & Scroll Parallax Targets
    const pointer = { x: 0, y: 0 };
    let scrollRatio = 0;

    const handlePointerMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };

    const handleScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollRatio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    // WebGL Context Loss Protection
    let contextLost = false;
    const handleContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const handleContextRestored = () => {
      contextLost = false;
    };
    renderer.domElement.addEventListener("webglcontextlost", handleContextLost);
    renderer.domElement.addEventListener("webglcontextrestored", handleContextRestored);

    const clock = new THREE.Clock();
    let elapsed = 0;
    let frameId = 0;
    const timerRef = { current: 0 };
    let disposed = false;

    const renderFrame = (dt: number) => {
      elapsed += dt;

      // Smooth exponential damping for camera mouse & scroll parallax
      const targetCamX = pointer.x * 0.95;
      const targetCamY = 0.3 + pointer.y * 0.65 - scrollRatio * 1.4;
      const targetCamZ = 12.5 - scrollRatio * 1.8;

      camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamX, 3.5, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamY, 3.5, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCamZ, 3.5, dt);
      camera.lookAt(0, -scrollRatio * 0.9, -2.5);

      // Animate core group
      coreGroup.rotation.y = THREE.MathUtils.damp(
        coreGroup.rotation.y,
        elapsed * 0.18 + pointer.x * 0.45,
        3.5,
        dt
      );
      coreGroup.rotation.x = THREE.MathUtils.damp(
        coreGroup.rotation.x,
        Math.sin(elapsed * 0.3) * 0.12 - pointer.y * 0.3,
        3.5,
        dt
      );
      coreGroup.position.y = 0.2 + Math.sin(elapsed * 0.7) * 0.22 - scrollRatio * 0.8;

      innerMesh.rotation.y -= dt * 0.28;
      innerMesh.rotation.z += dt * 0.16;
      energyMesh.rotation.x += dt * 0.45;
      energyMesh.rotation.y += dt * 0.55;

      ring1.rotation.z += dt * 0.35;
      ring2.rotation.y -= dt * 0.28;
      ring3.rotation.x += dt * 0.22;

      // Orbit rim light gently
      rimLight.position.x = Math.cos(elapsed * 0.4) * 7;
      rimLight.position.y = Math.sin(elapsed * 0.5) * 4;

      // Animate instanced geometric shards
      for (let i = 0; i < shardCount; i++) {
        const d = shardData[i];
        _dummy.position.set(
          d.baseX + Math.sin(elapsed * d.speed + d.phase) * 0.35,
          d.baseY + Math.cos(elapsed * d.speed * 0.9 + d.phase) * 0.45,
          d.baseZ
        );
        _dummy.rotation.set(
          elapsed * d.speed * 0.7 + d.phase,
          elapsed * d.speed * 0.9,
          d.phase * 0.5
        );
        _dummy.scale.setScalar(d.scale);
        _dummy.updateMatrix();
        shardInstanced.setMatrixAt(i, _dummy.matrix);
      }
      shardInstanced.instanceMatrix.needsUpdate = true;

      // Gentle drift of particle cloud
      particles.rotation.y = elapsed * 0.03 + pointer.x * 0.08;
      particles.rotation.x = pointer.y * 0.05;

      renderer.render(scene, camera);
    };

    // Initial render
    renderFrame(0.016);

    const tick = () => {
      if (disposed) return;

      if (document.hidden || pausedRef.current || contextLost || reducedMotionRef.current) {
        clock.getDelta(); // prevent huge delta jump upon resume
        timerRef.current = window.setTimeout(tick, 220);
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
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
      renderer.domElement.removeEventListener("webglcontextlost", handleContextLost);
      renderer.domElement.removeEventListener("webglcontextrestored", handleContextRestored);

      disposeSceneResources(scene);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (fallbackActive) {
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none bg-black bg-gradient-mesh opacity-90"
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
    >
      <div ref={mountRef} className="w-full h-full" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,transparent_15%,rgba(0,0,0,0.72)_100%)] pointer-events-none" />
    </div>
  );
}
