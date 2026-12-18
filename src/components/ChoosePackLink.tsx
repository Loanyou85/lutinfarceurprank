"use client";

import Link from "next/link";
import type { PackId } from "@/lib/packs";

/** Mémorise l'offre choisie sur l'accueil pour la présélectionner à l'étape paiement. */
export function ChoosePackLink({ pack, className, children }: { pack: PackId; className?: string; children: React.ReactNode }) {
  return (
    <Link
      href="/creer"
      prefetch={false}
      className={className}
      onClick={() => {
        try {
          localStorage.setItem("lfp_pack", pack);
        } catch {
          /* navigation privée */
        }
      }}
    >
      {children}
    </Link>
  );
}
