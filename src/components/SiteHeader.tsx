import Link from "next/link";
import { Logo } from "./Logo";

export function SiteHeader() {
  return (
    <header className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between px-4 pt-3 sm:px-6">
      <Logo />
      <Link
        href="/mes-videos"
        prefetch={false}
        className="inline-flex min-h-12 items-center rounded-full px-4 text-[0.95rem] font-semibold text-cream/90 hover:text-cream"
      >
        Mes vidéos
      </Link>
    </header>
  );
}
