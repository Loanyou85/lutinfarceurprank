import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Snow } from "@/components/Snow";
import { HeroIllustration } from "@/components/HeroIllustration";
import { ExampleVideo } from "@/components/ExampleVideo";
import { StepBreakfast, StepMischief, StepPhoto } from "@/components/StepIllustrations";
import { ChoosePackLink } from "@/components/ChoosePackLink";
import { BRAND_ASSETS, CONTACT_EMAIL } from "@/lib/brand";
import { PACKS, formatEuros, pricePerVideo } from "@/lib/packs";

const STEPS = [
  {
    title: "Photo de la pièce",
    text: "Le soir, sapin allumé, prenez la pièce en photo depuis un coin, en hauteur. Votre lutin y est posé.",
    Illustration: StepPhoto,
  },
  {
    title: "Choisissez la bêtise",
    text: "Papier toilette, biscuits, luge sur un plateau… un tap suffit. Ou inventez la vôtre.",
    Illustration: StepMischief,
  },
  {
    title: "Vidéo prête au petit-déjeuner",
    text: "En quelques minutes, la caméra de surveillance a « tout filmé ». Lancez la révélation devant les enfants.",
    Illustration: StepBreakfast,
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
  const fromPrice = pricePerVideo(PACKS[2]);
  return (
    <>
      <Snow />
      <SiteHeader />
      <main id="contenu" className="relative z-10">
        {/* ───────── Héros ───────── */}
        <section className="mx-auto flex min-h-[calc(100svh-4rem)] max-w-5xl flex-col items-center px-4 pb-8 pt-4 text-center sm:px-6">
          <h1 className="fade-up max-w-[18ch] text-[2.35rem] font-semibold sm:text-6xl">
            Cette nuit, votre lutin a été filmé.
          </h1>
          <p className="fade-up mt-3 max-w-[38ch] text-[1.05rem] text-cream/85 sm:text-xl" style={{ animationDelay: "80ms" }}>
            Prenez votre salon en photo, choisissez sa bêtise : on vous livre la vidéo de la caméra de surveillance
            pour le réveil des enfants.
          </p>

          <div className="relative my-3 flex w-full max-w-[22rem] flex-1 items-center justify-center sm:max-w-md">
            <div className="aspect-[400/540] max-h-[46svh] w-full sm:max-h-[52svh]">
              <HeroIllustration imageSrc={BRAND_ASSETS.heroImage} />
            </div>
          </div>

          <Link href="/creer" prefetch={false} className="btn btn-primary btn-lg pulse w-full max-w-sm">
            <span aria-hidden="true">🎄</span> Générer ma vidéo du lutin
          </Link>
          <p className="mt-3 text-[0.95rem] text-cream/75">
            Prête en 3 à 10 min · dès {fromPrice} la vidéo · sans application
          </p>
        </section>

        {/* ───────── Comment ça marche ───────── */}
        <section aria-labelledby="comment" className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
          <h2 id="comment" className="text-center text-3xl font-semibold sm:text-4xl">
            Comment ça marche
          </h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-3">
            {STEPS.map(({ title, text, Illustration }, i) => (
              <li key={title} className="card flex items-center gap-4 p-5 sm:flex-col sm:text-center">
                <div className="flex-none">
                  <Illustration />
                </div>
                <div>
                  <p className="text-sm font-bold uppercase tracking-wider text-gold">Étape {i + 1}</p>
                  <h3 className="mt-0.5 text-xl font-semibold">{title}</h3>
                  <p className="mt-1 text-[0.98rem] text-cream/80">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* ───────── Exemple ───────── */}
        <section aria-labelledby="exemple" className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
          <h2 id="exemple" className="text-center text-3xl font-semibold sm:text-4xl">
            Ce que voient les enfants au réveil
          </h2>
          <p className="mx-auto mt-2 max-w-prose text-center text-cream/80">
            Votre pièce, votre lutin, une caméra qui a tout enregistré.
          </p>
          <div className="mt-6 flex justify-center">
            <ExampleVideo />
          </div>
        </section>

        {/* ───────── Offres ───────── */}
        <section aria-labelledby="offres" className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
          <h2 id="offres" className="text-center text-3xl font-semibold sm:text-4xl">
            Les offres
          </h2>
          <p className="mt-2 text-center text-cream/80">Prix TTC. Paiement unique, sans abonnement. Les crédits restent sur votre compte.</p>
          <ul className="mt-8 grid gap-4 sm:grid-cols-3 sm:items-stretch">
            {PACKS.map((pack) => {
              const featured = Boolean(pack.badge);
              return (
                <li
                  key={pack.id}
                  className={`card relative flex flex-col p-6 ${featured ? "border-2 border-gold sm:-my-3 sm:py-9" : ""}`}
                >
                  {pack.badge && (
                    <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-gold px-4 py-1 text-sm font-bold text-night">
                      {pack.badge}
                    </span>
                  )}
                  <h3 className="text-2xl font-semibold">{pack.name}</h3>
                  <p className="mt-1 text-cream/80">{pack.description}</p>
                  <p className="mt-4 font-display text-4xl font-semibold">{formatEuros(pack.priceCents)}</p>
                  <p className="text-sm text-cream/70">
                    {pack.credits > 1 ? `soit ${pricePerVideo(pack)} la vidéo` : "TTC"}
                  </p>
                  <ChoosePackLink
                    pack={pack.id}
                    className={`btn btn-block mt-6 ${featured ? "btn-gold" : "btn-ghost"}`}
                  >
                    Choisir
                  </ChoosePackLink>
                </li>
              );
            })}
          </ul>
        </section>

        {/* ───────── FAQ ───────── */}
        <section aria-labelledby="faq" className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
          <h2 id="faq" className="text-center text-3xl font-semibold sm:text-4xl">
            Questions fréquentes
          </h2>
          <div className="mt-6 space-y-3">
            {FAQ.map(({ q, a }) => (
              <details key={q} className="card group px-5">
                <summary className="flex min-h-14 items-center justify-between gap-4 py-3 text-lg font-semibold">
                  {q}
                  <svg className="chevron h-5 w-5 flex-none transition-transform" viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M5 8l5 5 5-5" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
                  </svg>
                </summary>
                <p className="pb-5 text-cream/85">{a}</p>
              </details>
            ))}
          </div>
          <p className="mt-6 text-center text-cream/75">
            Une autre question ?{" "}
            <a className="link" href={`mailto:${CONTACT_EMAIL}`}>
              Écrivez-nous
            </a>
          </p>
        </section>

        {/* ───────── Dernier appel ───────── */}
        <section className="mx-auto max-w-xl px-4 py-10 text-center sm:px-6">
          <p className="font-display text-2xl">Les enfants dorment ? C&apos;est le moment.</p>
          <Link href="/creer" prefetch={false} className="btn btn-primary btn-lg mt-5 w-full max-w-sm">
            <span aria-hidden="true">🎄</span> Générer ma vidéo du lutin
          </Link>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
