import { Logo } from "./Logo";
import { PhotoBackground } from "./PhotoBackground";

export const FLOW_STEPS = ["Compte", "Photo", "Lutin", "Bêtise", "Paiement", "Vidéo"] as const;
export type FlowStep = (typeof FLOW_STEPS)[number];

/** En-tête du parcours : logo + barre de progression toujours visible. */
export function FlowHeader({ step }: { step: FlowStep }) {
  const index = FLOW_STEPS.indexOf(step);
  const pct = Math.round(((index + 1) / FLOW_STEPS.length) * 100);
  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-black/55 backdrop-blur-xl">
      <div className="mx-auto flex max-w-xl items-center justify-between px-4 pt-1.5">
        <Logo />
        <p className="text-sm font-semibold text-white/85" aria-hidden="true">
          {index + 1}/{FLOW_STEPS.length} · {step}
        </p>
      </div>
      <div
        className="mx-auto max-w-xl px-4 pb-3 pt-1"
        role="progressbar"
        aria-label={`Étape ${index + 1} sur ${FLOW_STEPS.length} : ${step}`}
        aria-valuemin={1}
        aria-valuemax={FLOW_STEPS.length}
        aria-valuenow={index + 1}
      >
        <div className="flex gap-1.5">
          {FLOW_STEPS.map((s, i) => (
            <span
              key={s}
              className={`h-1.5 flex-1 rounded-full transition-colors ${i <= index ? "bg-white" : "bg-white/15"}`}
            />
          ))}
        </div>
        <span className="sr-only">{pct} %</span>
      </div>
    </header>
  );
}

export function FlowMain({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PhotoBackground variant="flou" />
      <main id="contenu" className="relative z-10 mx-auto w-full max-w-xl px-4 pb-16 pt-5">
        {children}
      </main>
    </>
  );
}
