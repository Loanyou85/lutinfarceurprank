import Link from "next/link";
import { BRAND_ASSETS } from "@/lib/brand";
import { LutinLogoMark } from "./Lutin";

/** Logo : la tête du lutin qui rigole + « Lutin Farceur Prank ». EMPLACEMENT : public/brand/logo.svg */
export function Logo({ href = "/", compact = false }: { href?: string; compact?: boolean }) {
  return (
    <Link href={href} className="inline-flex min-h-12 items-center gap-2.5 rounded-xl" aria-label="Lutin Farceur Prank, accueil">
      {BRAND_ASSETS.logo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={BRAND_ASSETS.logo} alt="" className="h-10 w-auto" />
      ) : (
        <>
          <LutinLogoMark size={compact ? 38 : 44} />
          <span className="font-display text-[1.15rem] leading-none font-semibold tracking-tight">
            Lutin Farceur <span className="text-gold">Prank</span>
          </span>
        </>
      )}
    </Link>
  );
}
