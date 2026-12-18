import type { NextConfig } from "next";
import { existsSync } from "node:fs";
import path from "node:path";

/**
 * Illustrations fournies par le studio. Si un fichier manque, le site affiche
 * un dessin vectoriel de remplacement (voir README, section « Emplacements »).
 */
const has = (file: string) => (existsSync(path.join(process.cwd(), "public", file)) ? "1" : "");


const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  // La caméra est autorisée uniquement pour notre propre origine.
  { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  env: {
    NEXT_PUBLIC_HAS_HERO_PNG: has("illustrations/hero.png"),
    NEXT_PUBLIC_HAS_LOGO_SVG: has("brand/logo.svg"),
    NEXT_PUBLIC_HAS_EXAMPLE_VIDEO: has("media/exemple.mp4"),
    NEXT_PUBLIC_HAS_EXAMPLE_POSTER: has("media/exemple.jpg"),
  },
  serverExternalPackages: ["sharp"],
  images: { qualities: [50, 75, 80] },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
