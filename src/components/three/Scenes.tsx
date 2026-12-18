"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Elf } from "./Elf";
import { SnowGround, Tree, TREE_TOP } from "./Tree";
import { SnowParticles, Stage, usePrefersReducedMotion } from "./Stage";
import { seeded } from "./kit";

type SceneProps = { className?: string; capture?: boolean; onReady?: () => void };

/** Accueil : le lutin perché en haut du sapin, qui rigole en déroulant du papier toilette. */
export function HeroScene({ className, capture, onReady }: SceneProps) {
  const reduced = usePrefersReducedMotion();
  const animate = !reduced && !capture;
  return (
    <Stage
      className={className}
      capture={capture}
      onReady={onReady}
      camera={{ position: [0, 3.7, 16.2], fov: 30, target: [0, 3.55, 0] }}
    >
      <HeroContent animate={animate} />
      <SnowParticles animate={animate} count={220} area={[10, 9, 7]} center={[0, 4, 0]} />
    </Stage>
  );
}

function HeroContent({ animate }: { animate: boolean }) {
  const elf = useRef<THREE.Group>(null);
  const anchor = useRef<THREE.Object3D>(null);
  const [paperFrom, setPaperFrom] = useState<THREE.Vector3 | null>(null);

  useLayoutEffect(() => {
    if (!elf.current || !anchor.current) return;
    elf.current.updateWorldMatrix(true, true);
    setPaperFrom(anchor.current.getWorldPosition(new THREE.Vector3()));
  }, []);

  useFrame(({ clock }) => {
    if (!animate || !elf.current) return;
    elf.current.rotation.y = -0.18 + Math.sin(clock.getElapsedTime() * 0.5) * 0.06;
  });

  return (
    <group position={[0, 0, 0]}>
      <Tree animate={animate} paperFrom={paperFrom} />
      <Elf ref={elf} pose="sit" holdRoll rollAnchorRef={anchor} animate={animate} position={[0, TREE_TOP - 0.32, 0.05]} rotation={[0, -0.18, 0]} scale={0.88} />
      <SnowGround />
    </group>
  );
}

/** Écran d'attente : le lutin court dans la neige. */
export function RunnerScene({ className, capture, onReady }: SceneProps) {
  const reduced = usePrefersReducedMotion();
  const animate = !reduced && !capture;
  return (
    <Stage className={className} capture={capture} onReady={onReady} camera={{ position: [3.2, 2.4, 7.4], fov: 30, target: [0, 1.4, 0] }} keyLight={[-4, 8, 5]}>
      <group rotation={[0, Math.PI / 2 - 0.25, 0]}>
        <Elf pose="run" animate={animate} position={[0, 0.72, 0]} scale={0.8} />
      </group>
      <ScrollingSnow animate={animate} />
      <SnowParticles animate={animate} count={260} area={[12, 7, 8]} center={[0, 3, 0]} speed={0.5} wind={-0.9} />
    </Stage>
  );
}

function ScrollingSnow({ animate }: { animate: boolean }) {
  const mounds = useRef<THREE.Group>(null);
  const r = seeded(2);
  const items = Array.from({ length: 14 }, (_, i) => ({ x: -9 + i * 1.4 + r() * 0.6, z: -1.6 + r() * 3.2, s: 0.25 + r() * 0.45 }));
  useFrame((_, dt) => {
    if (!animate || !mounds.current) return;
    for (const m of mounds.current.children) {
      m.position.x += Math.min(dt, 0.05) * 2.4;
      if (m.position.x > 9) m.position.x -= 19.6;
    }
  });
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[6, 64]} />
        <meshStandardMaterial color="#eef3fb" roughness={0.95} />
      </mesh>
      <group ref={mounds}>
        {items.map((it, i) => (
          <mesh key={i} position={[it.x, -it.s * 0.55, it.z]} scale={[it.s * 1.8, it.s, it.s * 1.4]} receiveShadow castShadow>
            <sphereGeometry args={[1, 24, 16]} />
            <meshStandardMaterial color="#f4f7fd" roughness={0.95} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/** Portrait (logo, emails) : la tête du lutin qui rigole. */
export function PortraitScene({ className, capture, onReady }: SceneProps) {
  const reduced = usePrefersReducedMotion();
  return (
    <Stage className={className} capture={capture} onReady={onReady} camera={{ position: [0.6, 1.9, 5.2], fov: 26, target: [0.25, 1.85, 0] }} bloom={0.4}>
      <Elf pose="sit" animate={!reduced && !capture} position={[0, 0, 0]} rotation={[0, -0.12, 0]} />
    </Stage>
  );
}
