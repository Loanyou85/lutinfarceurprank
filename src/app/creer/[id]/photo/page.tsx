import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getOwnedVideoPage, EDITABLE_STATUSES, resumePath } from "@/lib/videos";
import { FlowHeader, FlowMain } from "@/components/FlowHeader";
import { CameraStep } from "@/components/CameraStep";

export const metadata: Metadata = { title: "Photo de la pièce", robots: { index: false } };

export default async function PhotoPage({ params }: PageProps<"/creer/[id]/photo">) {
  const { id } = await params;
  const user = await requireUser(`/creer/${id}/photo`);
  const video = await getOwnedVideoPage(user.id, id);
  if (!EDITABLE_STATUSES.includes(video.status)) redirect(resumePath(video));
  return (
    <>
      <FlowHeader step="Photo" />
      <FlowMain>
        <h1 className="text-[1.75rem] font-semibold">Photographiez la pièce</h1>
        <p className="mb-4 mt-1 text-cream/85">Une seule photo : c&apos;est le décor de la vidéo.</p>
        <CameraStep
          videoId={video.id}
          kind="room"
          initialBorrow={video.borrow_mascot}
          nextHref={`/creer/${video.id}/lutin`}
          borrowNextHref={`/creer/${video.id}/betise`}
        />
      </FlowMain>
    </>
  );
}
