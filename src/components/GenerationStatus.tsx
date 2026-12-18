"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { VideoStatus } from "@/lib/types";

const STEPS = [
  { key: "pay", label: "Paiement confirmé" },
  { key: "film", label: "Le lutin fait sa bêtise" },
  { key: "edit", label: "Montage de la caméra" },
];

function stepIndex(status: VideoStatus, paid: boolean) {
  if (!paid) return 0;
  if (status === "editing") return 2;
  return 1;
}

/** Écran d'attente : interroge le serveur toutes les 4 s et bascule sur la vidéo dès qu'elle est prête. */
export function GenerationStatus({ videoId, initialStatus, initialPaid }: { videoId: string; initialStatus: VideoStatus; initialPaid: boolean }) {
  const router = useRouter();
  const [status, setStatus] = useState(initialStatus);
  const [paid, setPaid] = useState(initialPaid);
  const [since] = useState(() => Date.now());
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    let stop = false;
    const tick = async () => {
      try {
        const res = await fetch(`/api/videos/${videoId}/status`, { cache: "no-store" });
        if (res.ok) {
          const data = (await res.json()) as { status: VideoStatus; paid: boolean };
          if (stop) return;
          setStatus(data.status);
          setPaid(data.paid);
          if (data.status === "ready") router.replace(`/videos/${videoId}`);
        }
      } catch {
        /* réseau : on réessaie au prochain tour */
      }
      setNow(Date.now());
    };
    const id = setInterval(tick, 4000);
    tick();
    return () => {
      stop = true;
      clearInterval(id);
    };
  }, [videoId, router]);

  if (status === "failed") {
    return (
      <div className="card space-y-3 p-6 text-center" role="alert">
        <p className="text-4xl" aria-hidden="true">🧯</p>
        <h1 className="text-[1.6rem] font-bold tracking-[-0.04em]">Le lutin a fait tomber la caméra…</h1>
        <p className="text-white/75">
          La vidéo n&apos;a pas pu être créée malgré plusieurs essais. <strong className="text-white">Votre crédit vous a été rendu.</strong>{" "}
          Réessayez avec une autre photo, plus nette et plus lumineuse.
        </p>
        <Link href="/creer" prefetch={false} className="btn btn-primary btn-block">Réessayer</Link>
      </div>
    );
  }

  const waitingPayment = !paid && (status === "awaiting_payment" || status === "draft");
  const slowPayment = waitingPayment && now - since > 120_000;
  const current = stepIndex(status, paid);

  return (
    <div className="space-y-6" aria-live="polite">
      {/* Le lutin court dans la neige */}
      <div className="relative h-36 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04]" aria-hidden="true">
        <div className="absolute inset-x-0 bottom-0 h-10 rounded-t-[50%] bg-white/90" />
        <div className="elf-run absolute bottom-7 left-0 w-full">
          <span className="elf-hop text-5xl">🧝</span>
        </div>
      </div>

      <div className="text-center">
        <h1 className="text-[1.75rem] font-bold leading-tight tracking-[-0.04em]">
          {waitingPayment ? "Confirmation du paiement…" : "Votre lutin prépare son coup…"}
        </h1>
        <p className="mt-1 text-white/70">{waitingPayment ? "Quelques secondes." : "(3 à 10 minutes)"}</p>
      </div>

      <div className="h-1 overflow-hidden rounded-full bg-white/10">
        <div className="progress-indeterminate h-full w-1/3 rounded-full bg-white" />
      </div>

      <ol className="card divide-y divide-white/10">
        {STEPS.map((s, i) => (
          <li key={s.key} className="flex items-center gap-3 px-4 py-3.5">
            <span
              className={`flex h-6 w-6 flex-none items-center justify-center rounded-full text-[13px] font-bold ${
                i < current ? "bg-white text-black" : i === current ? "border-2 border-white" : "border border-white/25 text-white/40"
              }`}
              aria-hidden="true"
            >
              {i < current ? "✓" : i + 1}
            </span>
            <span className={i <= current ? "font-medium" : "text-white/45"}>{s.label}</span>
            {i === current && <span className="spin ml-auto h-4 w-4 rounded-full border-2 border-white/20 border-t-white" aria-hidden="true" />}
          </li>
        ))}
      </ol>

      <p className="rounded-2xl border border-white/10 bg-white/[0.06] p-4 text-[15px] text-white/80">
        ✉️ On vous envoie un email dès que c&apos;est prêt, <strong className="text-white">vous pouvez fermer la page</strong>.
      </p>
      {slowPayment && (
        <p className="text-center text-[15px] text-white/70">
          Le paiement met du temps à être confirmé par la banque. Vous recevrez l&apos;email automatiquement.
        </p>
      )}
    </div>
  );
}
