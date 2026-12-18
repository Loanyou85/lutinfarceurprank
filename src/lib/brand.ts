/** Emplacements des illustrations fournies (détectés à la compilation, cf. next.config.ts). */
export const BRAND_ASSETS = {
  heroImage: process.env.NEXT_PUBLIC_HAS_HERO_PNG ? "/illustrations/hero.png" : null,
  logo: process.env.NEXT_PUBLIC_HAS_LOGO_SVG ? "/brand/logo.svg" : null,
  exampleVideo: process.env.NEXT_PUBLIC_HAS_EXAMPLE_VIDEO ? "/media/exemple.mp4" : null,
  examplePoster: process.env.NEXT_PUBLIC_HAS_EXAMPLE_POSTER ? "/media/exemple.jpg" : null,
};

export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "bonjour@lutinfarceurprank.fr";
