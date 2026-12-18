import * as THREE from "three";

/**
 * Briques communes des scènes 3D : textures procédurales (aucun fichier à télécharger),
 * matériaux « jouet en feutre », géométries courbes (bonnet, chaussons, rubans de papier).
 */

// ─────────────────────────────────────────────────────────────
// Aléatoire déterministe : même rendu à chaque chargement
// ─────────────────────────────────────────────────────────────
export function seeded(seed = 1) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// ─────────────────────────────────────────────────────────────
// Textures procédurales (créées une seule fois)
// ─────────────────────────────────────────────────────────────
const cache = new Map<string, THREE.Texture>();

function canvasTexture(key: string, size: number, draw: (ctx: CanvasRenderingContext2D, size: number) => void, repeat = 1) {
  const hit = cache.get(key);
  if (hit) return hit;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  draw(ctx, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.anisotropy = 4;
  cache.set(key, tex);
  return tex;
}

/** Fibres de feutre (relief). */
export function feltBump() {
  return canvasTexture("felt", 256, (ctx, n) => {
    const r = seeded(7);
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, n, n);
    for (let i = 0; i < 2600; i++) {
      const x = r() * n;
      const y = r() * n;
      const a = r() * Math.PI;
      const l = 2 + r() * 6;
      const v = 100 + Math.floor(r() * 80);
      ctx.strokeStyle = `rgb(${v},${v},${v})`;
      ctx.lineWidth = 0.6 + r() * 0.8;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
      ctx.stroke();
    }
  }, 3);
}

/** Rayures rouge et crème (collants du lutin). */
export function stripes() {
  const tex = canvasTexture("stripes", 64, (ctx, n) => {
    ctx.fillStyle = "#f6efe3";
    ctx.fillRect(0, 0, n, n);
    ctx.fillStyle = "#c22f28";
    ctx.fillRect(0, 0, n, n / 2);
  });
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.repeat.set(1, 5);
  return tex;
}

/** Papier toilette : pointillés de prédécoupe. */
export function paperTexture() {
  const tex = canvasTexture("paper", 128, (ctx, n) => {
    ctx.fillStyle = "#fbf8f2";
    ctx.fillRect(0, 0, n, n);
    ctx.fillStyle = "#d8d0c2";
    for (let x = 6; x < n; x += 10) ctx.fillRect(x, n / 2 - 1, 4, 2);
    const r = seeded(3);
    for (let i = 0; i < 500; i++) {
      ctx.fillStyle = `rgba(0,0,0,${r() * 0.04})`;
      ctx.fillRect(r() * n, r() * n, 1, 1);
    }
  });
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Flocon flou pour les particules de neige. */
export function snowSprite() {
  const tex = canvasTexture("snow", 64, (ctx, n) => {
    const g = ctx.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.35, "rgba(255,255,255,0.8)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, n, n);
  });
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

/** Bord du sol enneigé qui se fond dans le décor. */
export function radialFade() {
  const tex = canvasTexture("fade", 256, (ctx, n) => {
    const g = ctx.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.6, "rgba(255,255,255,0.9)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, n, n);
  });
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

// ─────────────────────────────────────────────────────────────
// Matériaux
// ─────────────────────────────────────────────────────────────
const mats = new Map<string, THREE.Material>();
function memo<T extends THREE.Material>(key: string, make: () => T): T {
  const hit = mats.get(key);
  if (hit) return hit as T;
  const m = make();
  mats.set(key, m);
  return m;
}

/** Feutre doux, légèrement duveteux (sheen). */
export function felt(color: string) {
  return memo(`felt:${color}`, () => {
    const bump = feltBump();
    const base = new THREE.Color(color);
    const hsl = { h: 0, s: 0, l: 0 };
    base.getHSL(hsl);
    return new THREE.MeshPhysicalMaterial({
      color: base,
      roughness: 0.95,
      sheen: 0.7,
      sheenRoughness: 0.75,
      sheenColor: new THREE.Color().setHSL(hsl.h, Math.min(1, hsl.s * 1.1), Math.min(0.85, hsl.l * 1.6)),
      bumpMap: bump,
      bumpScale: 0.9,
    });
  });
}

export function skin() {
  return memo("skin", () =>
    new THREE.MeshPhysicalMaterial({
      color: "#f2b994",
      roughness: 0.58,
      sheen: 0.35,
      sheenRoughness: 0.5,
      sheenColor: new THREE.Color("#ffc9ad"),
    }),
  );
}

export function blush() {
  return memo("blush", () =>
    new THREE.MeshStandardMaterial({ color: "#f07d7a", roughness: 0.75, transparent: true, opacity: 0.55, depthWrite: false }),
  );
}

export function glossy(color: string, roughness = 0.12) {
  return memo(`glossy:${color}:${roughness}`, () =>
    new THREE.MeshPhysicalMaterial({ color, roughness, clearcoat: 1, clearcoatRoughness: 0.05 }),
  );
}

export function gold() {
  return memo("gold", () => new THREE.MeshStandardMaterial({ color: "#e8b74a", metalness: 1, roughness: 0.22 }));
}

export function ornament(color: string) {
  return memo(`orn:${color}`, () =>
    new THREE.MeshPhysicalMaterial({
      color,
      metalness: 0.55,
      roughness: 0.18,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
    }),
  );
}

export function paper() {
  return memo("paper", () =>
    new THREE.MeshStandardMaterial({ map: paperTexture(), roughness: 0.95, side: THREE.DoubleSide }),
  );
}

export function plain(color: string, roughness = 0.8) {
  return memo(`plain:${color}:${roughness}`, () => new THREE.MeshStandardMaterial({ color, roughness }));
}

/** Ampoule lumineuse (non éclairée, déclenche le halo de bloom). */
export function bulb(color: string, power = 6) {
  return memo(`bulb:${color}:${power}`, () => {
    const c = new THREE.Color(color).multiplyScalar(power);
    return new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
  });
}

// ─────────────────────────────────────────────────────────────
// Géométries
// ─────────────────────────────────────────────────────────────

/**
 * Cône courbé (bonnet tombant, chausson pointu) : l'axe suit une courbe de Bézier
 * quadratique (0,0,0) → (0, h·rise, 0) → (bend, h·rise − droop, 0).
 */
export function bentCone({
  radius,
  height,
  bend,
  droop,
  rise = 0.85,
  radial = 48,
  segments = 48,
  tipRadius = 0.02,
}: {
  radius: number;
  height: number;
  bend: number;
  droop: number;
  rise?: number;
  radial?: number;
  segments?: number;
  tipRadius?: number;
}) {
  const geo = new THREE.CylinderGeometry(tipRadius, radius, height, radial, segments, false);
  const p0 = new THREE.Vector2(0, 0);
  const p1 = new THREE.Vector2(0, height * rise);
  const p2 = new THREE.Vector2(bend, height * rise - droop);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const t = (v.y + height / 2) / height;
    const u = 1 - t;
    const cx = u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x;
    const cy = u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y;
    const tx = 2 * u * (p1.x - p0.x) + 2 * t * (p2.x - p1.x);
    const ty = 2 * u * (p1.y - p0.y) + 2 * t * (p2.y - p1.y);
    const len = Math.hypot(tx, ty) || 1;
    const nx = ty / len;
    const ny = -tx / len;
    pos.setXYZ(i, cx + nx * v.x, cy + ny * v.x, v.z);
  }
  geo.computeVertexNormals();
  return { geometry: geo, tip: new THREE.Vector3(p2.x, p2.y, 0) };
}

/**
 * Ruban plat le long d'une courbe (papier toilette). `outward` donne la normale de la surface
 * en chaque point (vers l'extérieur du sapin par défaut).
 */
export function ribbon(
  curve: THREE.Curve<THREE.Vector3>,
  width: number,
  samples = 200,
  outward: (p: THREE.Vector3) => THREE.Vector3 = (p) => new THREE.Vector3(p.x, 0, p.z).normalize(),
) {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const length = curve.getLength();
  const pts = curve.getSpacedPoints(samples);
  for (let i = 0; i <= samples; i++) {
    const p = pts[i];
    const t = curve.getTangentAt(i / samples);
    let n = outward(p);
    if (n.lengthSq() < 1e-6) n = new THREE.Vector3(0, 0, 1);
    const side = new THREE.Vector3().crossVectors(t, n).normalize();
    const nn = new THREE.Vector3().crossVectors(side, t).normalize();
    for (const s of [-0.5, 0.5]) {
      positions.push(p.x + side.x * width * s, p.y + side.y * width * s, p.z + side.z * width * s);
      normals.push(nn.x, nn.y, nn.z);
      uvs.push(s + 0.5, ((i / samples) * length) / width);
    }
    if (i < samples) {
      const a = i * 2;
      indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}
