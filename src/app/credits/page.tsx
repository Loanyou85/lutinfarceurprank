import type { Metadata } from "next";
import { getProfile, requireUser } from "@/lib/auth";
import { FlowMain } from "@/components/FlowHeader";
import { SiteHeader } from "@/components/SiteHeader";
import { PayPanel } from "@/components/PayPanel";

export const metadata: Metadata = { title: "Acheter des crédits", robots: { index: false } };

export default async function CreditsPage({ searchParams }: PageProps<"/credits">) {
  const user = await requireUser("/credits");
  const profile = await getProfile(user.id);
  const sp = await searchParams;
  return (
    <>
      <SiteHeader />
      <FlowMain>
        <h1 className="text-[1.75rem] font-semibold">Acheter des crédits</h1>
        <p className="mt-1 text-cream/85">
          Vous avez {profile?.credits ?? 0} crédit{(profile?.credits ?? 0) > 1 ? "s" : ""}. 1 crédit = 1 vidéo livrée.
        </p>
        {sp.annule && <p className="mt-3 rounded-2xl bg-cream/10 p-3 text-[0.95rem]">Paiement annulé : rien n&apos;a été débité.</p>}
        <div className="mt-6">
          <PayPanel videoId={null} credits={0} />
        </div>
      </FlowMain>
    </>
  );
}
