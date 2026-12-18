import Link from "next/link";
import { PhotoBackground } from "@/components/PhotoBackground";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-svh max-w-md flex-col items-center justify-center px-6 text-center">
      <PhotoBackground variant="flou" />
      <p className="text-5xl" aria-hidden="true">🧝</p>
      <h1 className="mt-3 text-[2rem] font-bold tracking-[-0.05em]">Le lutin a caché cette page</h1>
      <p className="mt-2 text-white/70">Elle n&apos;existe pas ou plus.</p>
      <Link href="/" className="btn btn-primary btn-block mt-6">Retour à l&apos;accueil</Link>
    </main>
  );
}
