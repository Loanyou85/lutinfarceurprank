"use client";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto flex min-h-svh max-w-md flex-col items-center justify-center px-6 text-center">
      <p className="text-5xl" aria-hidden="true">🧯</p>
      <h1 className="mt-3 text-[2rem] font-bold tracking-[-0.05em]">Oups, une bêtise de trop</h1>
      <p className="mt-2 text-white/70">Une erreur est survenue. Réessayez dans un instant.</p>
      <button type="button" onClick={reset} className="btn btn-primary btn-block mt-6">Réessayer</button>
    </main>
  );
}
