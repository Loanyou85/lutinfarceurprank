"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { EffectComposer, Bloom, ToneMapping, SMAA } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { seeded, snowSprite } from "./kit";

/**
 * Canevas 3D commun : éclairage studio chaleureux, reflets (environnement procédural,
 * sans téléchargement), ombres douces, halo des ampoules (bloom), tone mapping filmique.
 * Ne calcule des images que lorsqu'il est visible ; figé si « réduire les animations ».
 */

export interface StageProps {
  camera: { position: [number, number, number]; fov: number; target: [number, number, number] };
  children: React.ReactNode;
  className?: string;
  /** Pour la capture d'images fixes (script de rendu). */
  capture?: boolean;
  onReady?: () => void;
  bloom?: number;
  keyLight?: [number, number, number];
}

function CameraTarget({ target }: { target: [number, number, number] }) {
  const camera = useThree((s) => s.camera);
  useEffect(() => {
    camera.lookAt(...target);
    camera.updateProjectionMatrix();
  }, [camera, target]);
  return null;
}

function StudioEnvironment() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = 0.4;
    return () => {
      scene.environment = null;
      env.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return null;
}

function FirstFrame({ onReady }: { onReady?: () => void }) {
  const done = useRef(false);
  useFrame(() => {
    if (!done.current) {
      done.current = true;
      requestAnimationFrame(() => onReady?.());
    }
  });
  return null;
}

export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduced;
}

export function Stage({ camera, children, className, capture = false, onReady, bloom = 0.9, keyLight = [-3.5, 7, 6] }: StageProps) {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (!wrap.current || capture) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "100px" });
    io.observe(wrap.current);
    return () => io.disconnect();
  }, [capture]);

  const dpr: [number, number] = capture ? [2, 2] : [1, 1.75];

  return (
    <div ref={wrap} className={className}>
      <Canvas
        dpr={dpr}
        shadows={{ type: THREE.PCFShadowMap }}
        frameloop={reduced || !visible ? "demand" : "always"}
        gl={{ antialias: false, alpha: true, powerPreference: "high-performance", preserveDrawingBuffer: capture }}
        camera={{ position: camera.position, fov: camera.fov, near: 0.1, far: 60 }}
        style={{ background: "transparent" }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0);
          gl.outputColorSpace = THREE.SRGBColorSpace;
        }}
      >
        <CameraTarget target={camera.target} />
        <StudioEnvironment />
        <hemisphereLight args={["#c7d4ff", "#3a2616", 0.35]} />
        <directionalLight
          position={keyLight}
          intensity={2.6}
          color="#ffe4c4"
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.0004}
          shadow-normalBias={0.02}
          shadow-camera-left={-5}
          shadow-camera-right={5}
          shadow-camera-top={8}
          shadow-camera-bottom={-2}
          shadow-camera-near={0.5}
          shadow-camera-far={30}
          shadow-radius={6}
        />
        <directionalLight position={[4, 4, -6]} intensity={1.9} color="#8fb0ff" />
        <directionalLight position={[3, 2, 6]} intensity={0.5} color="#ffd2a8" />
        {children}
        <FirstFrame onReady={onReady} />
        <EffectComposer multisampling={0} enableNormalPass={false}>
          <Bloom mipmapBlur luminanceThreshold={1.1} luminanceSmoothing={0.2} intensity={bloom} radius={0.7} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
          <SMAA />
        </EffectComposer>
      </Canvas>
    </div>
  );
}

/** Neige qui tombe en 3D (particules). */
export function SnowParticles({
  count = 260,
  area = [9, 9, 6],
  center = [0, 3, 0],
  speed = 0.35,
  wind = 0,
  animate = true,
}: {
  count?: number;
  area?: [number, number, number];
  center?: [number, number, number];
  speed?: number;
  wind?: number;
  animate?: boolean;
}) {
  const points = useRef<THREE.Points>(null);
  const { positions, speeds } = useMemo(() => {
    const r = seeded(4);
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = center[0] + (r() - 0.5) * area[0];
      positions[i * 3 + 1] = center[1] + (r() - 0.5) * area[1];
      positions[i * 3 + 2] = center[2] + (r() - 0.5) * area[2];
      speeds[i] = 0.5 + r();
    }
    return { positions, speeds };
  }, [count, area, center]);

  useFrame(({ clock }, dt) => {
    if (!animate || !points.current) return;
    const attr = points.current.geometry.attributes.position as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    const t = clock.getElapsedTime();
    const bottom = center[1] - area[1] / 2;
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 1] -= speeds[i] * speed * Math.min(dt, 0.05);
      arr[i * 3] += (Math.sin(t * 0.6 + i) * 0.08 + wind) * Math.min(dt, 0.05);
      if (arr[i * 3 + 1] < bottom) arr[i * 3 + 1] += area[1];
    }
    attr.needsUpdate = true;
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        map={snowSprite()}
        size={0.11}
        sizeAttenuation
        transparent
        depthWrite={false}
        opacity={0.9}
        color="#ffffff"
      />
    </points>
  );
}
