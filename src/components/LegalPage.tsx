import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { PhotoBackground } from "./PhotoBackground";

/** Gabarit des pages légales. Les mentions entre crochets surlignées sont à compléter. */
export function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <>
      <PhotoBackground variant="flou" />
      <SiteHeader />
      <main id="contenu" className="relative z-10 mx-auto max-w-2xl px-5 pb-10 pt-6">
        <h1 className="text-[2rem] font-bold leading-tight tracking-[-0.05em]">{title}</h1>
        <p className="mt-1 text-[14px] text-white/55">Dernière mise à jour : {updated}</p>
        <div className="prose-legal mt-6">{children}</div>
      </main>
      <SiteFooter />
    </>
  );
}

export function Todo({ children }: { children: React.ReactNode }) {
  return <span className="todo">[{children}]</span>;
}
