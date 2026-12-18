/** Offres (prix TTC en centimes). Partagé client/serveur. */
export type PackId = "single" | "pass" | "pack5";

export interface Pack {
  id: PackId;
  name: string;
  credits: number;
  priceCents: number;
  description: string;
  badge?: string;
}

export const PACKS: Pack[] = [
  {
    id: "single",
    name: "1 vidéo",
    credits: 1,
    priceCents: 699,
    description: "Une bêtise filmée, livrée pour le réveil.",
  },
  {
    id: "pass",
    name: "Pass Lutin",
    credits: 3,
    priceCents: 1699,
    description: "3 vidéos : l'arrivée, la grosse bêtise, le départ.",
    badge: "Le plus choisi",
  },
  {
    id: "pack5",
    name: "Pack 5 vidéos",
    credits: 5,
    priceCents: 2799,
    description: "De quoi tenir jusqu'au matin de Noël.",
  },
];

export function getPack(id: string): Pack | undefined {
  return PACKS.find((p) => p.id === id);
}

export function formatEuros(cents: number): string {
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(cents / 100);
}

/** Prix par vidéo, pour l'affichage (« soit 5,66 € la vidéo »). */
export function pricePerVideo(pack: Pack): string {
  return formatEuros(Math.round(pack.priceCents / pack.credits));
}
