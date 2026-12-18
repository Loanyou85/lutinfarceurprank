import Link from "next/link";
import { Logo } from "./Logo";

export function SiteHeader() {
  return (
    <header className="relative z-10 mx-auto flex w-full max-w-xl items-center justify-between px-5 pt-2">
      <Logo />
      <Link
        href="/mes-videos"
        prefetch={false}
        className="inline-flex min-h-11 items-center rounded-xl border border-cream/15 bg-cream/5 px-3.5 text-[0.95rem] font-semibold text-cream hover:bg-cream/10"
      >
        Mes vidéos
      </Link>
    </header>
  );
}
