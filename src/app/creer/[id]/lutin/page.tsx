import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getOwnedVideoPage, EDITABLE_STATUSES, resumePath } from "@/lib/videos";
import { FlowHeader, FlowMain } from "@/components/FlowHeader";
import { CameraStep } from "@/components/CameraStep";

export const metadata: Metadata = { title: "Gros plan du lutin", robots: { index: false } };

export default async function LutinPage({ params }: PageProps<"/creer/[id]/lutin">) {
  const { id } = await params;
  const user = await requireUser(`/creer/${id}/lutin`);
  const video = await getOwnedVideoPage(user.id, id);
  if (!EDITABLE_STATUSES.includes(video.status)) redirect(resumePath(video));
  if (!video.room_photo_path) redirect(`/creer/${id}/photo`);
  if (video.borrow_mascot) redirect(`/creer/${id}/betise`);
  return (
    <>
      <FlowHeader step="Lutin" />
      <FlowMain>
        <p className="text-sm font-bold uppercase tracking-wider text-gold">Facultatif · recommandé</p>
        <h1 className="mt-1 text-[1.75rem] font-semibold">Un gros plan de votre lutin</h1>
        <p className="mb-4 mt-1 text-cream/85">Pour une ressemblance parfaite, prenez votre lutin en photo de près.</p>
        <CameraStep videoId={video.id} kind="elf" nextHref={`/creer/${video.id}/betise`} skipHref={`/creer/${video.id}/betise`} />
      </FlowMain>
    </>
  );
}
