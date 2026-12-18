import Link from "next/link";
import { CONTACT_EMAIL } from "@/lib/brand";
import { ManageCookiesButton } from "./CookieBanner";

export function SiteFooter() {
  return (
    <footer className="relative z-10 mt-10 border-t border-white/10">
      <div className="mx-auto max-w-xl px-5 py-10">
        <p className="font-display text-lg">
          Lutin Farceur <span className="text-white">Prank</span>
        </p>
        <p className="mt-1 text-[0.95rem] text-white/75">
          La caméra de surveillance qui a tout vu. Vidéos créées par IA à partir de vos photos.
        </p>
        <nav aria-label="Informations légales" className="mt-6">
          <ul className="grid grid-cols-2 gap-x-6 gap-y-1 text-[0.95rem] sm:flex sm:flex-wrap">
            <li><Link className="inline-flex min-h-12 items-center underline-offset-4 hover:underline" href="/mentions-legales">Mentions légales</Link></li>
            <li><Link className="inline-flex min-h-12 items-center underline-offset-4 hover:underline" href="/cgv">CGV</Link></li>
            <li><Link className="inline-flex min-h-12 items-center underline-offset-4 hover:underline" href="/confidentialite">Confidentialité</Link></li>
            <li><Link className="inline-flex min-h-12 items-center underline-offset-4 hover:underline" href="/cookies">Cookies</Link></li>
            <li><a className="inline-flex min-h-12 items-center underline-offset-4 hover:underline" href={`mailto:${CONTACT_EMAIL}`}>Contact</a></li>
            {process.env.NEXT_PUBLIC_ANALYTICS_SRC && <li><ManageCookiesButton /></li>}
          </ul>
        </nav>
        <p className="mt-6 text-sm text-white/60">© {new Date().getFullYear()} Lutin Farceur Prank. Paiement sécurisé par Stripe.</p>
      </div>
    </footer>
  );
}
