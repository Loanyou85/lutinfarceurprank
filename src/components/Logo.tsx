import Link from "next/link";
import { BRAND_ASSETS } from "@/lib/brand";

/**
 * Logo. EMPLACEMENT : public/brand/logo.svg (tête du lutin qui rigole + texte).
 * Tant qu'il n'est pas fourni, on affiche le nom seul.
 */
export function Logo({ href = "/" }: { href?: string; compact?: boolean }) {
  return (
    <Link href={href} className="inline-flex min-h-12 items-center rounded-xl" aria-label="Lutin Farceur Prank, accueil">
      {BRAND_ASSETS.logo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={BRAND_ASSETS.logo} alt="" className="h-10 w-auto" />
      ) : (
        <span className="font-display text-[1.15rem] leading-none font-semibold tracking-tight">
          Lutin Farceur <span className="text-gold">Prank</span>
        </span>
      )}
    </Link>
  );
}
