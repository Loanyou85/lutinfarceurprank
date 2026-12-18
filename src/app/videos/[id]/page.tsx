import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getOwnedVideoPage, resumePath } from "@/lib/videos";
import { BUCKETS, SIGNED_TTL, signedUrl } from "@/lib/storage";
import { FlowHeader, FlowMain } from "@/components/FlowHeader";
import { RevealPlayer } from "@/components/RevealPlayer";
import { VideoActions } from "@/components/VideoActions";

export const metadata: Metadata = { title: "Votre vidéo", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function VideoPage({ params }: PageProps<"/videos/[id]">) {
  const { id } = await params;
  const user = await requireUser(`/videos/${id}`);
  const video = await getOwnedVideoPage(user.id, id);
  if (["draft", "awaiting_payment", "queued", "generating", "editing"].includes(video.status)) redirect(resumePath(video));

  if (video.status === "failed") {
    return (
      <>
        <FlowHeader step="Vidéo" />
        <FlowMain>
          <div className="card space-y-3 p-6 text-center">
            <h1 className="text-[1.6rem] font-bold tracking-[-0.04em]">Cette vidéo n&apos;a pas pu être créée</h1>
            <p className="text-white/75">Votre crédit vous a été rendu.</p>
            <Link href="/creer" prefetch={false} className="btn btn-primary btn-block">Réessayer</Link>
          </div>
        </FlowMain>
      </>
    );
  }

  if (video.deleted_at || !video.output_vertical_path || !video.output_horizontal_path) {
    return (
      <>
        <FlowHeader step="Vidéo" />
        <FlowMain>
          <div className="card space-y-3 p-6 text-center">
            <h1 className="text-[1.6rem] font-bold tracking-[-0.04em]">Vidéo supprimée</h1>
            <p className="text-white/75">Pour protéger vos données, les vidéos sont supprimées automatiquement après 30 jours.</p>
            <Link href="/mes-videos" className="btn btn-ghost btn-block">Mes vidéos</Link>
          </div>
        </FlowMain>
      </>
    );
  }

  const [vertical, horizontal, lastFrame] = await Promise.all([
    signedUrl(BUCKETS.videos, video.output_vertical_path, SIGNED_TTL.view),
    signedUrl(BUCKETS.videos, video.output_horizontal_path, SIGNED_TTL.view),
    video.last_frame_path ? signedUrl(BUCKETS.videos, video.last_frame_path, SIGNED_TTL.view).catch(() => null) : null,
  ]);
  const camLabel = `CAM ${(video.room_label || "SALON").toUpperCase()}`;
  const canRegenerate = video.regenerations_used === 0 && !video.photos_deleted_at && Boolean(video.room_photo_path);

  return (
    <>
      <FlowHeader step="Vidéo" />
      <FlowMain>
        <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/40 px-3.5 py-1.5 text-[13px] font-medium text-white/85">
          <span className="h-1.5 w-1.5 rounded-full bg-[#ff3b30]" aria-hidden="true" /> {camLabel} · séquence enregistrée
        </p>
        <h1 className="mt-3 text-[2rem] font-bold leading-[1.05] tracking-[-0.05em]">La caméra a tout filmé 🎄</h1>
        <p className="mt-2 text-white/75">Au petit-déjeuner, lancez la révélation devant les enfants.</p>

        <div className="mt-5">
          <RevealPlayer verticalUrl={vertical} horizontalUrl={horizontal} camLabel={camLabel} />
        </div>

        <details className="card mt-4 px-4">
          <summary className="flex min-h-14 items-center justify-between font-semibold">
            Voir la vidéo avant (aperçu sans les enfants)
            <span className="chevron transition-transform" aria-hidden="true">⌄</span>
          </summary>
          <video src={vertical} controls playsInline preload="none" className="mb-4 aspect-[9/16] w-full rounded-xl bg-black" />
        </details>

        {lastFrame && (
          <section className="card mt-6 overflow-hidden" aria-labelledby="magie">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={lastFrame} alt="Dernière image de la vidéo : la pose finale du lutin" className="w-full" />
            <div className="p-4">
              <h2 id="magie" className="text-[1.15rem] font-bold tracking-[-0.02em]">Pour que la magie continue au réveil</h2>
              <p className="mt-1 text-white/75">Installez votre lutin comme sur cette image avant que les enfants se lèvent.</p>
            </div>
          </section>
        )}

        <div className="mt-6">
          <VideoActions videoId={video.id} canRegenerate={canRegenerate} />
        </div>

        <p className="mt-8 text-center text-[13px] text-white/45">Vidéo créée par IA à partir de votre photo.</p>
      </FlowMain>
    </>
  );
}
