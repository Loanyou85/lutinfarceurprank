import Image from "next/image";
import { BACKGROUNDS } from "@/lib/brand";

/**
 * Fond photo plein écran, fixe derrière le contenu.
 *  - « net » : accueil, la photo telle quelle avec un dégradé pour la lisibilité ;
 *  - « flou » : parcours (email, photo, paiement…), on ne devine que les couleurs.
 */
export function PhotoBackground({ variant }: { variant: "net" | "flou" }) {
  const net = variant === "net";
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-night">
      <Image
        src={net ? BACKGROUNDS.accueil : BACKGROUNDS.flou}
        alt=""
        fill
        priority={net}
        sizes="100vw"
        quality={net ? 80 : 50}
        className={net ? "object-cover object-[35%_center]" : "scale-110 object-cover blur-2xl"}
      />
      {net ? (
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(15,27,51,0.88)_0%,rgba(15,27,51,0.35)_32%,rgba(15,27,51,0.15)_55%,rgba(15,27,51,0.85)_88%,#0f1b33_100%)]" />
      ) : (
        <div className="absolute inset-0 bg-night/60" />
      )}
    </div>
  );
}
