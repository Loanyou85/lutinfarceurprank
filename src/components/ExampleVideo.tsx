import Image from "next/image";
import { BACKGROUNDS, BRAND_ASSETS } from "@/lib/brand";
import { CctvClock } from "./CctvClock";

/**
 * Vidéo d'exemple en lecture automatique, sans le son.
 * EMPLACEMENT : public/media/exemple.mp4 (+ affiche public/media/exemple.jpg).
 * En son absence : la photo de fond, avec le rendu et les incrustations de la caméra.
 */
export function ExampleVideo() {
  if (BRAND_ASSETS.exampleVideo) {
    return (
      <video
        className="mx-auto aspect-[9/16] max-h-[70svh] w-auto rounded-2xl bg-black object-cover shadow-2xl"
        src={BRAND_ASSETS.exampleVideo}
        poster={BRAND_ASSETS.examplePoster ?? undefined}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-label="Exemple de vidéo : un lutin filmé par la caméra de surveillance du salon"
      />
    );
  }
  return (
    <div
      className="relative mx-auto aspect-[510/865] max-h-[70svh] overflow-hidden rounded-2xl bg-black shadow-2xl"
      role="img"
      aria-label="Exemple : le salon filmé par la caméra de surveillance, le lutin assis sur le meuble"
      data-placeholder="media/exemple.mp4"
    >
      <Image src={BACKGROUNDS.exempleCctv} alt="" fill loading="eager" sizes="(max-width: 640px) 90vw, 420px" className="object-cover" />
      <div className="cctv-grain pointer-events-none absolute inset-0" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_50%,rgba(0,0,0,0.75)_100%)]" />
      <div className="pointer-events-none absolute inset-0 font-mono text-[12px] font-bold tracking-wider text-white/90 [text-shadow:0_1px_2px_#000]">
        <div className="absolute left-3 top-3">
          24/12/{new Date().getFullYear()}&nbsp;&nbsp;<CctvClock />
        </div>
        <div className="alert-blink absolute left-3 top-8 text-[#FF3B30]">● REC</div>
        <div className="absolute bottom-3 left-3">CAM SALON</div>
      </div>
      <div className="scanline pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-transparent via-white/5 to-transparent" />
    </div>
  );
}
