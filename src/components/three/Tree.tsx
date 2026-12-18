"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { felt, gold, ornament, paper, plain, ribbon, seeded } from "./kit";

/**
 * Sapin décoré en 3D : étages de branches touffues, guirlande lumineuse qui scintille,
 * boules brillantes, cadeaux… et papier toilette déroulé par le lutin.
 */

export const TREE_TOP = 4.55;
const LAYERS = Array.from({ length: 5 }, (_, i) => ({
  base: 0.42 + i * 0.8,
  radius: 1.78 - i * 0.33,
  height: 1.6 - i * 0.1,
}));

/** Rayon extérieur lissé du sapin à la hauteur y (pour poser lumières, boules, papier). */
export function treeRadius(y: number) {
  const t = THREE.MathUtils.clamp((y - 0.42) / (TREE_TOP - 0.42), 0, 1);
  return 1.82 * (1 - t) + 0.06;
}

function layerRadius(y: number) {
  let r = 0;
  for (const l of LAYERS) {
    if (y >= l.base && y <= l.base + l.height) r = Math.max(r, l.radius * (1 - (y - l.base) / l.height));
  }
  return r;
}

const LIGHT_COLORS = ["#ffcf7a", "#fff1d0", "#ff9f6b", "#ffd98f"].map((c) => new THREE.Color(c));

export function Tree({ animate = true, paperFrom }: { animate?: boolean; paperFrom?: THREE.Vector3 | null }) {
  const lights = useRef<THREE.InstancedMesh>(null);
  const tufts = useRef<THREE.InstancedMesh>(null);

  const layerGeos = useMemo(
    () =>
      LAYERS.map((l, i) => {
        const g = new THREE.ConeGeometry(l.radius, l.height, 72, 6, true);
        const pos = g.attributes.position as THREE.BufferAttribute;
        const v = new THREE.Vector3();
        for (let k = 0; k < pos.count; k++) {
          v.fromBufferAttribute(pos, k);
          const a = Math.atan2(v.z, v.x);
          const bottom = 1 - (v.y + l.height / 2) / l.height; // 1 en bas, 0 au sommet
          const wave = Math.sin(a * 14 + i) * 0.05 + Math.sin(a * 5 + i * 2) * 0.04;
          v.x *= 1 + wave * bottom;
          v.z *= 1 + wave * bottom;
          v.y -= bottom * bottom * (0.1 + Math.abs(Math.sin(a * 7 + i)) * 0.12);
          pos.setXYZ(k, v.x, v.y, v.z);
        }
        g.computeVertexNormals();
        return g;
      }),
    [],
  );

  // Touffes d'aiguilles : petits cônes orientés vers l'extérieur et vers le bas
  const tuftData = useMemo(() => {
    const r = seeded(11);
    const items: { m: THREE.Matrix4; c: THREE.Color }[] = [];
    const greens = ["#1f4d3a", "#245a44", "#2b6650", "#1a4433", "#2f6e55"].map((c) => new THREE.Color(c));
    const q = new THREE.Quaternion();
    for (let i = 0; i < 420; i++) {
      const y = 0.5 + r() * (TREE_TOP - 0.75);
      const rad = layerRadius(y);
      if (rad < 0.08) continue;
      const a = r() * Math.PI * 2;
      const pos = new THREE.Vector3(Math.cos(a) * rad * 0.94, y, Math.sin(a) * rad * 0.94);
      const out = new THREE.Vector3(Math.cos(a), -0.55, Math.sin(a)).normalize();
      q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), out);
      const s = 0.7 + r() * 0.6;
      items.push({
        m: new THREE.Matrix4().compose(pos, q, new THREE.Vector3(s, s, s)),
        c: greens[Math.floor(r() * greens.length)].clone().multiplyScalar(0.9 + r() * 0.25),
      });
    }
    return items;
  }, []);

  // Guirlande lumineuse en spirale
  const lightData = useMemo(() => {
    const items: { p: THREE.Vector3; c: THREE.Color; phase: number }[] = [];
    const r = seeded(5);
    const turns = 5.5;
    const n = 70;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const y = TREE_TOP - 0.45 - t * (TREE_TOP - 0.85);
      const a = t * turns * Math.PI * 2 + 0.6;
      const rad = Math.max(layerRadius(y), treeRadius(y) * 0.8) + 0.03;
      items.push({
        p: new THREE.Vector3(Math.cos(a) * rad, y - Math.abs(Math.sin(a * 2.5)) * 0.06, Math.sin(a) * rad),
        c: LIGHT_COLORS[i % LIGHT_COLORS.length],
        phase: r() * Math.PI * 2,
      });
    }
    return items;
  }, []);

  const ornaments = useMemo(() => {
    const r = seeded(23);
    const colors = ["#c8362e", "#e8b74a", "#c8362e", "#e8b74a", "#f3efe7"];
    return Array.from({ length: 26 }, (_, i) => {
      const y = 0.75 + r() * (TREE_TOP - 1.6);
      const a = r() * Math.PI * 2;
      const rad = layerRadius(y) * 0.97 + 0.04;
      return {
        p: new THREE.Vector3(Math.cos(a) * rad, y - 0.08, Math.sin(a) * rad),
        color: colors[i % colors.length],
        size: 0.09 + r() * 0.05,
      };
    });
  }, []);

  // Papier toilette : drapé en spirale autour du sapin + bouts qui pendent
  const paperGeos = useMemo(() => {
    const geos: THREE.BufferGeometry[] = [];
    const pts: THREE.Vector3[] = [];
    if (paperFrom) pts.push(paperFrom.clone(), paperFrom.clone().add(new THREE.Vector3(0.25, -0.45, 0.35)));
    const turns = 2.25;
    const n = 90;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const a = 0.9 + t * turns * Math.PI * 2;
      const yBase = TREE_TOP - 0.75 - t * (TREE_TOP - 1.25);
      const sag = Math.abs(Math.sin(a * 2)) * 0.16;
      const rad = treeRadius(yBase) + 0.14;
      pts.push(new THREE.Vector3(Math.cos(a) * rad, yBase - sag, Math.sin(a) * rad));
    }
    const main = new THREE.CatmullRomCurve3(pts, false, "centripetal");
    geos.push(ribbon(main, 0.16, 420));

    // Bouts qui pendent des branches
    const r = seeded(31);
    for (let k = 0; k < 4; k++) {
      const y = 1.4 + k * 0.75 + r() * 0.2;
      const a = 0.4 + k * 1.9;
      const rad = treeRadius(y) + 0.1;
      const top = new THREE.Vector3(Math.cos(a) * rad, y, Math.sin(a) * rad);
      const len = 0.5 + r() * 0.45;
      const tail = new THREE.CatmullRomCurve3([
        top,
        top.clone().add(new THREE.Vector3(Math.cos(a) * 0.08, -len * 0.5, Math.sin(a) * 0.08)),
        top.clone().add(new THREE.Vector3(Math.cos(a) * 0.04 + 0.05, -len, Math.sin(a) * 0.04)),
      ]);
      geos.push(ribbon(tail, 0.15, 40, () => new THREE.Vector3(Math.cos(a), 0, Math.sin(a))));
    }
    return geos;
  }, [paperFrom]);

  const giftGeo = useMemo(() => new RoundedBoxGeometry(1, 1, 1, 4, 0.06), []);

  useLayoutEffect(() => {
    if (tufts.current) {
      tuftData.forEach(({ m, c }, i) => {
        tufts.current!.setMatrixAt(i, m);
        tufts.current!.setColorAt(i, c);
      });
      tufts.current.instanceMatrix.needsUpdate = true;
      if (tufts.current.instanceColor) tufts.current.instanceColor.needsUpdate = true;
    }
    if (lights.current) {
      const m = new THREE.Matrix4();
      lightData.forEach(({ p, c }, i) => {
        m.makeTranslation(p.x, p.y, p.z);
        lights.current!.setMatrixAt(i, m);
        lights.current!.setColorAt(i, c.clone().multiplyScalar(5));
      });
      lights.current.instanceMatrix.needsUpdate = true;
      if (lights.current.instanceColor) lights.current.instanceColor.needsUpdate = true;
    }
  }, [tuftData, lightData]);

  const tmp = useMemo(() => new THREE.Color(), []);
  useFrame(({ clock }) => {
    if (!animate || !lights.current) return;
    const t = clock.getElapsedTime();
    lightData.forEach(({ c, phase }, i) => {
      const k = 3.2 + 2.6 * (0.5 + 0.5 * Math.sin(t * 1.8 + phase));
      lights.current!.setColorAt(i, tmp.copy(c).multiplyScalar(k));
    });
    if (lights.current.instanceColor) lights.current.instanceColor.needsUpdate = true;
  });

  return (
    <group>
      {/* Tronc */}
      <mesh position={[0, 0.3, 0]} material={plain("#5a3b26", 0.9)} castShadow>
        <cylinderGeometry args={[0.2, 0.26, 0.7, 24]} />
      </mesh>

      {/* Étages de branches */}
      {LAYERS.map((l, i) => (
        <mesh
          key={i}
          geometry={layerGeos[i]}
          position={[0, l.base + l.height / 2, 0]}
          material={felt(i % 2 ? "#215640" : "#1d4b38")}
          castShadow
          receiveShadow
        />
      ))}
      <instancedMesh ref={tufts} args={[undefined, undefined, tuftData.length]} castShadow>
        <coneGeometry args={[0.13, 0.42, 7, 1]} />
        <meshStandardMaterial roughness={0.85} />
      </instancedMesh>

      {/* Boules */}
      {ornaments.map((o, i) => (
        <group key={i} position={o.p}>
          <mesh material={ornament(o.color)} castShadow>
            <sphereGeometry args={[o.size, 32, 24]} />
          </mesh>
          <mesh position={[0, o.size + 0.015, 0]} material={gold()}>
            <cylinderGeometry args={[o.size * 0.28, o.size * 0.28, 0.05, 12]} />
          </mesh>
        </group>
      ))}

      {/* Guirlande lumineuse */}
      <instancedMesh ref={lights} args={[undefined, undefined, lightData.length]}>
        <sphereGeometry args={[0.048, 12, 8]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      <pointLight position={[0.3, 2.2, 0.8]} color="#ffb768" intensity={4} distance={5} decay={2} />

      {/* Papier toilette */}
      {paperGeos.map((g, i) => (
        <mesh key={i} geometry={g} material={paper()} castShadow receiveShadow />
      ))}

      {/* Cadeaux */}
      <Gift geo={giftGeo} position={[-1.15, 0.26, 1.0]} size={[0.62, 0.52, 0.62]} rotationY={0.35} color="#c8362e" ribbonColor="#e8b74a" />
      <Gift geo={giftGeo} position={[1.2, 0.2, 0.9]} size={[0.5, 0.4, 0.5]} rotationY={-0.4} color="#e8b74a" ribbonColor="#c8362e" />
      <Gift geo={giftGeo} position={[0.35, 0.16, 1.45]} size={[0.38, 0.32, 0.38]} rotationY={0.8} color="#2b6650" ribbonColor="#fff3dd" />
    </group>
  );
}

function Gift({
  geo,
  position,
  size,
  rotationY,
  color,
  ribbonColor,
}: {
  geo: THREE.BufferGeometry;
  position: [number, number, number];
  size: [number, number, number];
  rotationY: number;
  color: string;
  ribbonColor: string;
}) {
  const [w, h, d] = size;
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh geometry={geo} scale={size} material={felt(color)} castShadow receiveShadow />
      <mesh scale={[w * 0.18, h * 1.01, d * 1.02]} material={glossyRibbon(ribbonColor)}>
        <boxGeometry />
      </mesh>
      <mesh scale={[w * 1.02, h * 1.01, d * 0.18]} material={glossyRibbon(ribbonColor)}>
        <boxGeometry />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * w * 0.13, h / 2 + 0.05, 0]} rotation={[Math.PI / 2, s * 0.5, 0]} scale={[1, 1, 0.6]} material={glossyRibbon(ribbonColor)}>
          <torusGeometry args={[0.08, 0.025, 10, 24]} />
        </mesh>
      ))}
    </group>
  );
}

const ribbonMats = new Map<string, THREE.Material>();
function glossyRibbon(color: string) {
  let m = ribbonMats.get(color);
  if (!m) {
    m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.3, sheen: 1, sheenColor: new THREE.Color("#ffffff"), sheenRoughness: 0.3 });
    ribbonMats.set(color, m);
  }
  return m;
}

/** Sol enneigé qui se fond dans le fond de page. */
export function SnowGround({ radius = 3.6 }: { radius?: number }) {
  const geo = useMemo(() => {
    const g = new THREE.CircleGeometry(radius, 96, 0, Math.PI * 2);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const r = seeded(9);
    for (let i = 0; i < pos.count; i++) pos.setY(i, (r() - 0.5) * 0.02);
    g.computeVertexNormals();
    return g;
  }, [radius]);
  const mat = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const ctx = c.getContext("2d")!;
    const grd = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    grd.addColorStop(0, "#fff");
    grd.addColorStop(0.62, "#fff");
    grd.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, 256, 256);
    const alpha = new THREE.CanvasTexture(c);
    return new THREE.MeshStandardMaterial({ color: "#d9e2f2", roughness: 1, alphaMap: alpha, transparent: true });
  }, []);
  return <mesh geometry={geo} material={mat} receiveShadow />;
}
