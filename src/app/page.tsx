import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Snow } from "@/components/Snow";
import { PhotoBackground } from "@/components/PhotoBackground";
import { ExampleVideo } from "@/components/ExampleVideo";
import { ChoosePackLink } from "@/components/ChoosePackLink";
import { CONTACT_EMAIL } from "@/lib/brand";
import { PACKS, formatEuros, pricePerVideo } from "@/lib/packs";

const STEPS = [
  {
    icon: "📸",
    title: "Photo de la pièce",
    text: "Le soir, sapin allumé, photographiez la pièce depuis un coin, en hauteur. Votre lutin y est posé.",
  },
  {
    icon: "🧻",
    title: "Choisissez la bêtise",
    text: "Papier toilette, biscuits, luge sur un plateau… un tap suffit. Ou inventez la vôtre.",
  },
  {
    icon: "☕",
    title: "Vidéo prête au petit-déjeuner",
    text: "En quelques minutes, la caméra de surveillance a « tout filmé ». Lancez la révélation devant les enfants.",
  },
];

const FAQ = [
  {
    q: "Est-ce que la vidéo a l'air vraie ?",
    a: "Oui, c'est tout l'intérêt : votre vraie pièce, votre vrai lutin, filmés comme par une caméra de surveillance la nuit (noir et blanc, grain, heure qui défile, petits bruits de pas et de grelot). Plus la photo est nette et prise de haut, plus l'illusion est parfaite.",
  },
  {
    q: "Combien de temps faut-il ?",
    a: "Moins de 2 minutes de votre côté. La vidéo est ensuite prête en 3 à 10 minutes et on vous prévient par email : vous pouvez aller vous coucher.",
  },
  {
    q: "Je n'ai pas de lutin à la maison.",
    a: "Pas de souci : touchez « On vous prête le nôtre » au moment de la photo. Notre lutin maison fera la bêtise chez vous.",
  },
  {
    q: "Que deviennent mes photos ?",
    a: "Elles sont stockées dans un espace privé, jamais publiées, et supprimées automatiquement dès qu'elles ne servent plus (48 h maximum après la livraison). Les vidéos sont supprimées au bout de 30 jours. Ne photographiez personne : la photo est refusée si une personne ou un visage apparaît.",
  },
  {
    q: "Et si la vidéo est ratée ?",
    a: "Vous pouvez la régénérer gratuitement une fois. Si la génération échoue pour une raison technique, on relance automatiquement, et si ça échoue encore, votre crédit vous est rendu.",
  },
  {
    q: "Pourquoi ne puis-je pas choisir une photo de ma galerie ?",
    a: "Pour que la vidéo soit crédible, la photo doit être prise maintenant, dans le bon cadrage. La caméra s'ouvre directement dans la page : pas besoin d'application.",
  },
  {
    q: "Et le droit de rétractation ?",
    a: "La vidéo étant un contenu numérique créé immédiatement à votre demande, vous renoncez à votre droit de rétractation au moment du paiement. Les crédits non utilisés restent sur votre compte.",
  },
];

export default function HomePage() {
  return (
    <>
      <PhotoBackground variant="net" />
      <Snow density={0.6} />
      <SiteHeader />
      <main id="contenu" className="relative z-10">
        {/* ───────── Héros : la photo du lutin en fond ───────── */}
        <section className="mx-auto flex min-h-[calc(100svh-3.75rem)] max-w-xl flex-col px-5 pb-7 pt-4">
          <p className="fade-up inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-black/40 px-3.5 py-1.5 text-[13px] font-medium text-white/85 backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-[#ff3b30]" aria-hidden="true" /> Caméra de surveillance · Spécial Noël 🎄
          </p>
          <h1 className="fade-up mt-4 text-[2.6rem] font-bold leading-[1.04] tracking-[-0.055em] [text-shadow:0_2px_24px_rgba(0,0,0,0.5)]">
            Cette nuit, votre lutin a été filmé.
          </h1>
          <p className="fade-up mt-3 max-w-[34ch] text-[1.05rem] font-medium leading-[1.55] text-white/85 [text-shadow:0_1px_12px_rgba(0,0,0,0.7)]" style={{ animationDelay: "80ms" }}>
            Prenez votre salon en photo, choisissez sa bêtise : on vous livre la vidéo de la caméra de surveillance pour
            le réveil des enfants.
          </p>

          <div className="flex-1" />

          <Link href="/creer" prefetch={false} className="btn btn-primary btn-lg pulse w-full">
            <span aria-hidden="true">🎄</span> Générer ma vidéo du lutin
          </Link>
          <p className="mt-3 text-center text-[14px] font-medium text-white/70">
            Prête en 3 à 10 min · dès {pricePerVideo(PACKS[2])} la vidéo · sans application
          </p>
        </section>

        {/* ───────── Contenu, sur un panneau qui glisse par-dessus la photo ───────── */}
        <div className="rounded-t-[1.75rem] border-t border-white/10 bg-black/85 backdrop-blur-2xl">
          <section aria-labelledby="comment" className="mx-auto max-w-xl px-5 pb-6 pt-10">
            <h2 id="comment" className="text-[1.875rem] font-bold leading-[1.1] tracking-[-0.04em]">Comment ça marche</h2>
            <ol className="mt-6 space-y-3">
              {STEPS.map(({ icon, title, text }, i) => (
                <li key={title} className="card flex gap-4 p-4">
                  <div className="flex h-12 w-12 flex-none items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] text-[1.5rem]" aria-hidden="true">
                    {icon}
                  </div>
                  <div>
                    <p className="text-[13px] font-medium text-white/50">Étape {i + 1}</p>
                    <h3 className="text-[17px] font-bold tracking-[-0.01em]">{title}</h3>
                    <p className="mt-1 text-[15px] leading-[1.55] text-white/65">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="exemple" className="mx-auto max-w-xl px-5 py-8">
            <h2 id="exemple" className="text-[1.875rem] font-bold leading-[1.1] tracking-[-0.04em]">Ce que voient les enfants au réveil</h2>
            <p className="mt-1 text-white/65">Votre pièce, votre lutin, une caméra qui a tout enregistré.</p>
            <div className="mt-5">
              <ExampleVideo />
            </div>
          </section>

          <section aria-labelledby="offres" className="mx-auto max-w-xl px-5 py-8">
            <h2 id="offres" className="text-[1.875rem] font-bold leading-[1.1] tracking-[-0.04em]">Les offres</h2>
            <p className="mt-1 text-white/65">Prix TTC, paiement unique, sans abonnement. Les crédits restent sur votre compte.</p>
            <ul className="mt-6 space-y-4">
              {PACKS.map((pack) => {
                const featured = Boolean(pack.badge);
                return (
                  <li key={pack.id} className={`card relative p-5 ${featured ? "!border-white/40 !bg-white/[0.09]" : ""}`}>
                    {pack.badge && (
                      <span className="absolute -top-3 left-5 rounded-full bg-berry px-3 py-0.5 text-[13px] font-semibold text-white">
                        {pack.badge}
                      </span>
                    )}
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="text-[19px] font-bold tracking-[-0.02em]">{pack.name}</h3>
                      <p className="text-[1.6rem] font-bold tracking-[-0.04em]">{formatEuros(pack.priceCents)}</p>
                    </div>
                    <p className="mt-1 text-white/65">{pack.description}</p>
                    {pack.credits > 1 && <p className="text-sm text-white/50">soit {pricePerVideo(pack)} la vidéo</p>}
                    <ChoosePackLink pack={pack.id} className={`btn btn-block mt-4 ${featured ? "btn-gold" : "btn-ghost"}`}>
                      Choisir
                    </ChoosePackLink>
                  </li>
                );
              })}
            </ul>
          </section>

          <section aria-labelledby="faq" className="mx-auto max-w-xl px-5 py-8">
            <h2 id="faq" className="text-[1.875rem] font-bold leading-[1.1] tracking-[-0.04em]">Questions fréquentes</h2>
            <div className="mt-5 space-y-2.5">
              {FAQ.map(({ q, a }) => (
                <details key={q} className="card px-4">
                  <summary className="flex min-h-14 items-center justify-between gap-4 py-3 text-[16px] font-semibold tracking-[-0.01em]">
                    {q}
                    <svg className="chevron h-5 w-5 flex-none transition-transform" viewBox="0 0 20 20" aria-hidden="true">
                      <path d="M5 8l5 5 5-5" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
                    </svg>
                  </summary>
                  <p className="pb-4 text-white/75">{a}</p>
                </details>
              ))}
            </div>
            <p className="mt-5 text-white/60">
              Une autre question ?{" "}
              <a className="link" href={`mailto:${CONTACT_EMAIL}`}>
                Écrivez-nous
              </a>
            </p>
          </section>

          <section className="mx-auto max-w-xl px-5 pb-4 pt-6 text-center">
            <p className="text-[1.6rem] font-bold tracking-[-0.04em]">Les enfants dorment ? C&apos;est le moment.</p>
            <Link href="/creer" prefetch={false} className="btn btn-primary btn-lg mt-4 w-full">
              <span aria-hidden="true">🎄</span> Générer ma vidéo du lutin
            </Link>
          </section>
          <SiteFooter />
        </div>
      </main>
    </>
  );
}
