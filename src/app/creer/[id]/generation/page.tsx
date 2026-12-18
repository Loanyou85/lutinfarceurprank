import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getOwnedVideoPage } from "@/lib/videos";
import { FlowHeader, FlowMain } from "@/components/FlowHeader";
import { GenerationStatus } from "@/components/GenerationStatus";

export const metadata: Metadata = { title: "Génération en cours", robots: { index: false } };

export default async function GenerationPage({ params }: PageProps<"/creer/[id]/generation">) {
  const { id } = await params;
  const user = await requireUser(`/creer/${id}/generation`);
  const video = await getOwnedVideoPage(user.id, id);
  if (video.status === "ready") redirect(`/videos/${id}`);
  if (video.status === "draft") redirect(`/creer/${id}/paiement`);
  return (
    <>
      <FlowHeader step="Vidéo" />
      <FlowMain>
        <GenerationStatus videoId={video.id} initialStatus={video.status} initialPaid={video.credit_consumed} />
      </FlowMain>
    </>
  );
}
