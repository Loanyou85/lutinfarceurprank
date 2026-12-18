"use client";

import { forwardRef, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { bentCone, blush, felt, glossy, gold, paper, plain, skin, stripes } from "./kit";

/**
 * Le lutin farceur, en 3D, façon poupée en feutre :
 * bonnet rouge pointu et tombant avec un grelot doré, grandes oreilles pointues,
 * joues rosées, sourire espiègle, tunique vert sapin à col rouge et collants rayés.
 *
 * Animations : respiration, clignement, clin d'œil, éclat de rire (toutes les ~8 s),
 * grelot qui tinte ; pose « run » pour l'écran d'attente.
 */

const RED = "#c8362e";
const FIR = "#1f4d3a";
const BROWN = "#3b2a1e";

export type ElfPose = "sit" | "run" | "wave";

interface ElfProps {
  pose?: ElfPose;
  holdRoll?: boolean;
  animate?: boolean;
  /** Reçoit la position (repère du lutin) du rouleau de papier, pour y accrocher un ruban. */
  rollAnchorRef?: React.RefObject<THREE.Object3D | null>;
  laughEvery?: number;
}

export const Elf = forwardRef<THREE.Group, ElfProps & JSX_Group>(function Elf(
  { pose = "sit", holdRoll = false, animate = true, rollAnchorRef, laughEvery = 8, ...group },
  ref,
) {
  const head = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const eyeL = useRef<THREE.Group>(null);
  const eyeR = useRef<THREE.Group>(null);
  const calm = useRef<THREE.Group>(null);
  const laugh = useRef<THREE.Group>(null);
  const bell = useRef<THREE.Group>(null);
  const armL = useRef<THREE.Group>(null);
  const armR = useRef<THREE.Group>(null);
  const legL = useRef<THREE.Group>(null);
  const legR = useRef<THREE.Group>(null);

  const hat = useMemo(() => bentCone({ radius: 0.5, height: 1.75, bend: 1.05, droop: 0.15, rise: 0.92 }), []);
  const shoe = useMemo(() => bentCone({ radius: 0.13, height: 0.5, bend: 0.0, droop: 0.0, rise: 1, radial: 24, segments: 16, tipRadius: 0.015 }), []);
  const tunic = useMemo(() => {
    const pts = [
      [0, 0], [0.5, 0], [0.6, 0.06], [0.6, 0.2], [0.53, 0.55], [0.42, 0.88], [0.3, 1.02], [0.18, 1.08], [0, 1.09],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(pts, 48);
  }, []);
  const legMat = useMemo(() => {
    const m = felt("#ffffff").clone() as THREE.MeshPhysicalMaterial;
    m.map = stripes();
    return m;
  }, []);

  const SEATED = pose !== "run";

  useFrame(({ clock }) => {
    if (!animate) return;
    const t = clock.getElapsedTime();

    // Respiration
    if (body.current) body.current.scale.y = 1 + Math.sin(t * 2.2) * 0.012;

    // Clignement (toutes les ~4 s) + clin d'œil droit (toutes les ~9 s)
    const blink = (t % 4.1) < 0.12;
    const wink = (t % 9.3) > 9.0;
    if (eyeL.current) eyeL.current.scale.y = blink ? 0.12 : 1;
    if (eyeR.current) eyeR.current.scale.y = blink || wink ? 0.12 : 1;

    // Éclat de rire périodique
    const phase = t % laughEvery;
    const laughing = phase > laughEvery - 1.6;
    if (calm.current) calm.current.visible = !laughing;
    if (laugh.current) laugh.current.visible = laughing;
    if (head.current) {
      const k = laughing ? Math.sin(phase * 22) : 0;
      head.current.rotation.z = Math.sin(t * 0.9) * 0.05 + k * 0.06;
      head.current.rotation.x = (laughing ? -0.12 : 0) + Math.sin(t * 0.7) * 0.03;
      head.current.position.y = 1.62 + (laughing ? Math.abs(k) * 0.04 : 0);
    }
    if (bell.current) bell.current.rotation.z = Math.sin(t * (laughing ? 26 : 3)) * (laughing ? 0.45 : 0.12);

    if (pose === "run") {
      const s = Math.sin(t * 15);
      if (legL.current) legL.current.rotation.x = s * 0.7;
      if (legR.current) legR.current.rotation.x = -s * 0.7;
      if (armL.current) armL.current.rotation.x = -s * 0.8;
      if (armR.current) armR.current.rotation.x = s * 0.8;
      if (body.current) body.current.position.y = Math.abs(Math.cos(t * 15)) * 0.08;
    } else if (pose === "wave" && armR.current) {
      armR.current.rotation.z = 2.5 + Math.sin(t * 6) * 0.25;
    } else if (armL.current && laughing) {
      armL.current.rotation.x = -0.95 + Math.sin(phase * 22) * 0.06;
    }
  });

  return (
    <group ref={ref} {...group}>
      <group ref={body}>
        {/* ── Jambes ── */}
        {([-1, 1] as const).map((side) => (
          <group
            key={side}
            ref={side < 0 ? legL : legR}
            position={[side * 0.22, SEATED ? 0.16 : 0.08, SEATED ? 0.22 : 0]}
            rotation={SEATED ? [-1.25 + (side > 0 ? 0.25 : 0), 0, side * 0.08] : [0, 0, 0]}
          >
            <mesh position={[0, -0.32, 0]} material={legMat} castShadow>
              <capsuleGeometry args={[0.115, 0.5, 8, 16]} />
            </mesh>
            {/* Chausson pointu qui remonte, avec un petit grelot */}
            <group position={[0, -0.66, 0.06]} rotation={[-1.2, 0, 0]}>
              <mesh geometry={shoe.geometry} material={felt(FIR)} castShadow />
              <mesh position={[0, 0.0, 0]} material={felt(FIR)}>
                <sphereGeometry args={[0.14, 24, 16]} />
              </mesh>
              <mesh position={[0, 0.5, 0]} material={gold()}>
                <sphereGeometry args={[0.045, 16, 12]} />
              </mesh>
            </group>
          </group>
        ))}

        {/* ── Tunique ── */}
        <mesh geometry={tunic} material={felt(FIR)} castShadow receiveShadow />
        <mesh position={[0, 0.3, 0]} rotation={[Math.PI / 2, 0, 0]} material={felt(BROWN)} castShadow>
          <torusGeometry args={[0.575, 0.065, 16, 64]} />
        </mesh>
        <mesh position={[0, 0.3, 0.63]} material={gold()}>
          <boxGeometry args={[0.2, 0.15, 0.04]} />
        </mesh>
        <mesh position={[0, 0.3, 0.655]} material={felt(BROWN)}>
          <boxGeometry args={[0.11, 0.07, 0.02]} />
        </mesh>
        {[0.56, 0.76].map((y) => (
          <mesh key={y} position={[0, y, y > 0.6 ? 0.45 : 0.535]} material={gold()}>
            <sphereGeometry args={[0.04, 16, 12]} />
          </mesh>
        ))}
        {/* Col à pétales rouges */}
        {Array.from({ length: 9 }, (_, i) => (
          <group key={i} rotation={[0, (i / 9) * Math.PI * 2, 0]}>
            <mesh position={[0, 0.98, 0.3]} rotation={[2.05, 0, 0]} scale={[1, 1, 0.32]} material={felt(RED)} castShadow>
              <coneGeometry args={[0.19, 0.44, 20]} />
            </mesh>
          </group>
        ))}

        {/* ── Bras ── */}
        <group ref={armL} position={[-0.43, 0.9, 0.02]} rotation={SEATED ? [-0.95, 0, -0.55] : [0, 0, -0.25]}>
          <mesh position={[0, -0.27, 0]} material={felt(FIR)} castShadow>
            <capsuleGeometry args={[0.1, 0.36, 8, 16]} />
          </mesh>
          <mesh position={[0, -0.47, 0]} rotation={[Math.PI / 2, 0, 0]} material={felt(RED)}>
            <torusGeometry args={[0.1, 0.035, 10, 24]} />
          </mesh>
          <mesh position={[0, -0.58, 0]} material={skin()} castShadow>
            <sphereGeometry args={[0.11, 24, 16]} />
          </mesh>
        </group>
        <group ref={armR} position={[0.43, 0.9, 0.02]} rotation={pose === "run" ? [0, 0, 0.25] : holdRoll ? [0, 0, 2.35] : [-0.6, 0, 0.5]}>
          <mesh position={[0, -0.27, 0]} material={felt(FIR)} castShadow>
            <capsuleGeometry args={[0.1, 0.36, 8, 16]} />
          </mesh>
          <mesh position={[0, -0.47, 0]} rotation={[Math.PI / 2, 0, 0]} material={felt(RED)}>
            <torusGeometry args={[0.1, 0.035, 10, 24]} />
          </mesh>
          <mesh position={[0, -0.58, 0]} material={skin()} castShadow>
            <sphereGeometry args={[0.11, 24, 16]} />
          </mesh>
          {holdRoll && (
            <group position={[0.02, -0.74, 0.04]} rotation={[0.3, 0, 0.5]}>
              <mesh material={paper()} castShadow>
                <cylinderGeometry args={[0.17, 0.17, 0.24, 32, 1, false]} />
              </mesh>
              <mesh material={plain("#b89f7d", 0.9)}>
                <cylinderGeometry args={[0.06, 0.06, 0.245, 24, 1, true]} />
              </mesh>
              <mesh position={[0, 0.123, 0]} rotation={[-Math.PI / 2, 0, 0]} material={plain("#efe8dc", 0.95)}>
                <ringGeometry args={[0.062, 0.17, 32]} />
              </mesh>
              <object3D ref={rollAnchorRef} position={[0.16, -0.02, 0.05]} />
            </group>
          )}
        </group>

        {/* ── Tête ── */}
        <group ref={head} position={[0, 1.62, 0]}>
          <mesh material={skin()} scale={[1.04, 1, 0.98]} castShadow>
            <sphereGeometry args={[0.6, 48, 32]} />
          </mesh>

          {/* Oreilles pointues */}
          {([-1, 1] as const).map((side) => (
            <group key={side} position={[side * 0.56, 0.04, -0.02]} rotation={[0, side * -0.25, side * -(Math.PI / 2 + 0.42)]}>
              <mesh position={[0, 0.3, 0]} scale={[1, 1, 0.38]} material={skin()} castShadow>
                <coneGeometry args={[0.17, 0.66, 24]} />
              </mesh>
              <mesh position={[0, 0.27, 0.045]} scale={[1, 1, 0.2]} material={plain("#e9a08a", 0.7)}>
                <coneGeometry args={[0.1, 0.48, 20]} />
              </mesh>
            </group>
          ))}

          {/* Joues rosées */}
          {([-1, 1] as const).map((side) => (
            <mesh key={side} position={[side * 0.32, -0.12, 0.47]} rotation={[0, side * 0.6, 0]} scale={[1, 0.72, 0.3]} material={blush()}>
              <sphereGeometry args={[0.13, 24, 16]} />
            </mesh>
          ))}

          {/* Nez */}
          <mesh position={[0, -0.03, 0.6]} material={glossy("#e99a7d", 0.45)} castShadow>
            <sphereGeometry args={[0.09, 24, 16]} />
          </mesh>

          {/* Expression calme et espiègle */}
          <group ref={calm}>
            {([-1, 1] as const).map((side) => (
              <group key={side} ref={side < 0 ? eyeL : eyeR} position={[side * 0.2, 0.1, 0.53]}>
                <mesh scale={[1, 1.22, 0.7]} material={glossy("#1b120c", 0.08)}>
                  <sphereGeometry args={[0.078, 24, 16]} />
                </mesh>
                <mesh position={[side * 0.02 + 0.02, 0.04, 0.05]} material={plain("#ffffff", 0.3)}>
                  <sphereGeometry args={[0.022, 12, 8]} />
                </mesh>
              </group>
            ))}
            {/* Sourcils : l'un plus haut, l'air malicieux */}
            <mesh position={[-0.21, 0.24, 0.53]} rotation={[0.2, 0, 0.18]} material={plain("#5b3a24")}>
              <capsuleGeometry args={[0.022, 0.12, 4, 8]} />
            </mesh>
            <mesh position={[0.21, 0.28, 0.52]} rotation={[0.2, 0, -0.32]} material={plain("#5b3a24")}>
              <capsuleGeometry args={[0.022, 0.12, 4, 8]} />
            </mesh>
            {/* Sourire en coin */}
            <mesh position={[0.02, -0.2, 0.52]} rotation={[-0.35, 0, Math.PI + 0.2 + (Math.PI - Math.PI * 0.8) / 2]} material={plain("#5a1c16", 0.5)}>
              <torusGeometry args={[0.15, 0.03, 12, 32, Math.PI * 0.8]} />
            </mesh>
          </group>

          {/* Éclat de rire */}
          <group ref={laugh} visible={false}>
            {([-1, 1] as const).map((side) => (
              <mesh key={side} position={[side * 0.2, 0.08, 0.54]} rotation={[-0.2, 0, Math.PI * 0.1]} material={plain("#1b120c", 0.4)}>
                <torusGeometry args={[0.07, 0.02, 10, 24, Math.PI * 0.8]} />
              </mesh>
            ))}
            <mesh position={[0, -0.22, 0.5]} scale={[1.35, 0.85, 0.55]} material={glossy("#5a1414", 0.4)}>
              <sphereGeometry args={[0.14, 32, 16]} />
            </mesh>
            <mesh position={[0, -0.28, 0.55]} scale={[1.1, 0.5, 0.5]} material={plain("#e97a7d", 0.6)}>
              <sphereGeometry args={[0.1, 24, 12]} />
            </mesh>
            <mesh position={[0, -0.13, 0.565]} material={plain("#fffaf3", 0.4)}>
              <boxGeometry args={[0.26, 0.05, 0.04]} />
            </mesh>
          </group>

          {/* Bonnet pointu tombant + bandeau vert à surpiqûre dorée */}
          <group position={[0, 0.37, -0.05]} rotation={[-0.16, 0, -0.08]}>
            <mesh geometry={hat.geometry} material={felt(RED)} castShadow />
            <mesh position={[0, -0.02, 0]} rotation={[Math.PI / 2, 0, 0]} material={felt(FIR)} castShadow>
              <torusGeometry args={[0.5, 0.1, 20, 64]} />
            </mesh>
            <mesh position={[0, -0.02, 0]} rotation={[Math.PI / 2, 0, 0]} material={gold()}>
              <torusGeometry args={[0.6, 0.011, 8, 64]} />
            </mesh>
            {/* Grelot doré au bout du bonnet */}
            <group ref={bell} position={[hat.tip.x, hat.tip.y, 0]}>
              <mesh position={[0, -0.1, 0]} material={gold()} castShadow>
                <sphereGeometry args={[0.13, 32, 24]} />
              </mesh>
              <mesh position={[0, -0.13, 0]} rotation={[0.2, 0, 0]} material={plain("#6e4b0e", 0.4)}>
                <torusGeometry args={[0.11, 0.012, 8, 32, Math.PI]} />
              </mesh>
              <mesh position={[0, 0.03, 0]} material={gold()}>
                <torusGeometry args={[0.035, 0.012, 8, 16]} />
              </mesh>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
});

type JSX_Group = Omit<React.ComponentProps<"group">, "ref">;
