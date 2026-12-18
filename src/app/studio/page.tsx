import { notFound } from "next/navigation";
import { Studio } from "./Studio";

/**
 * Studio de rendu (développement uniquement) : affiche une scène 3D seule,
 * pour générer les images fixes (affiches) avec `npm run render:3d`.
 */
export default async function StudioPage({ searchParams }: PageProps<"/studio">) {
  if (process.env.NODE_ENV === "production" && !process.env.ENABLE_STUDIO) notFound();
  const sp = await searchParams;
  const scene = typeof sp.scene === "string" ? sp.scene : "hero";
  const w = Number(sp.w ?? 400);
  const h = Number(sp.h ?? 540);
  return <Studio scene={scene} width={w} height={h} capture={sp.capture === "1"} />;
}
