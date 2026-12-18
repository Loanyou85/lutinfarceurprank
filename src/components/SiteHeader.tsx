import Link from "next/link";
import { Logo } from "./Logo";

export function SiteHeader() {
  return (
    <header className="relative z-10 mx-auto flex w-full max-w-xl items-center justify-between px-5 pt-2">
      <Logo />
      <Link
        href="/mes-videos"
        prefetch={false}
        className="inline-flex min-h-11 items-center rounded-full bg-white/[0.16] px-4 text-[15px] font-medium text-white backdrop-blur-md hover:bg-white/[0.22]"
      >
        Mes vidéos
      </Link>
    </header>
  );
}
