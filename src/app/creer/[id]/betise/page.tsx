import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getOwnedVideoPage, EDITABLE_STATUSES, resumePath } from "@/lib/videos";
import { FlowHeader, FlowMain } from "@/components/FlowHeader";
import { MischiefForm } from "@/components/MischiefForm";

export const metadata: Metadata = { title: "La bêtise", robots: { index: false } };

export default async function BetisePage({ params }: PageProps<"/creer/[id]/betise">) {
  const { id } = await params;
  const user = await requireUser(`/creer/${id}/betise`);
  const video = await getOwnedVideoPage(user.id, id);
  if (!EDITABLE_STATUSES.includes(video.status)) redirect(resumePath(video));
  if (!video.room_photo_path) redirect(`/creer/${id}/photo`);
  return (
    <>
      <FlowHeader step="Bêtise" />
      <FlowMain>
        <h1 className="text-[1.75rem] font-semibold">Que fait votre lutin cette nuit&nbsp;?</h1>
        <p className="mb-5 mt-1 text-cream/85">Un tap suffit.</p>
        <MischiefForm videoId={video.id} initialPreset={video.mischief_preset} initialCustom={video.mischief_custom} />
      </FlowMain>
    </>
  );
}
