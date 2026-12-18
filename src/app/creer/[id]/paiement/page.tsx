import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getProfile, requireUser } from "@/lib/auth";
import { getOwnedVideoPage, EDITABLE_STATUSES, resumePath } from "@/lib/videos";
import { getPreset } from "@/lib/mischiefs";
import { BUCKETS, SIGNED_TTL, signedUrl } from "@/lib/storage";
import { FlowHeader, FlowMain } from "@/components/FlowHeader";
import { PayPanel } from "@/components/PayPanel";

export const metadata: Metadata = { title: "Paiement", robots: { index: false } };

export default async function PaiementPage({ params, searchParams }: PageProps<"/creer/[id]/paiement">) {
  const { id } = await params;
  const sp = await searchParams;
  const user = await requireUser(`/creer/${id}/paiement`);
  const video = await getOwnedVideoPage(user.id, id);
  if (!EDITABLE_STATUSES.includes(video.status)) redirect(resumePath(video));
  if (!video.room_photo_path) redirect(`/creer/${id}/photo`);
  if (!video.action_en) redirect(`/creer/${id}/betise`);

  const profile = await getProfile(user.id);
  const photo = await signedUrl(BUCKETS.uploads, video.room_photo_path, SIGNED_TTL.view).catch(() => null);
  const preset = getPreset(video.mischief_preset);
  const mischief = [preset ? `${preset.emoji} ${preset.label}` : null, video.mischief_custom].filter(Boolean).join(" — ");

  return (
    <>
      <FlowHeader step="Paiement" />
      <FlowMain>
        <h1 className="text-[1.75rem] font-semibold">Votre vidéo</h1>
        {sp.annule && (
          <p className="mt-3 rounded-2xl bg-cream/10 p-3 text-[0.95rem]">Paiement annulé : rien n&apos;a été débité.</p>
        )}

        {/* Récapitulatif : la photo + la bêtise */}
        <div className="card mt-4 flex gap-4 p-3">
          {photo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photo} alt="Votre photo de la pièce" className="h-28 w-24 flex-none rounded-xl object-cover" />
          )}
          <div className="min-w-0 flex-1 py-1">
            <p className="text-sm font-bold uppercase tracking-wider text-gold">La bêtise</p>
            <p className="mt-0.5 font-semibold leading-snug">{mischief}</p>
            <p className="mt-1 text-sm text-cream/75">{video.borrow_mascot ? "Avec notre lutin prêté" : "Avec votre lutin"}</p>
            <div className="mt-1 flex gap-4 text-sm">
              <Link href={`/creer/${id}/photo`} className="inline-flex min-h-10 items-center underline">Changer la photo</Link>
              <Link href={`/creer/${id}/betise`} className="inline-flex min-h-10 items-center underline">Changer la bêtise</Link>
            </div>
          </div>
        </div>

        <div className="mt-6">
          <PayPanel videoId={video.id} credits={profile?.credits ?? 0} />
        </div>
      </FlowMain>
    </>
  );
}
