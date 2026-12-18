import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { safeNext } from "@/lib/safe-next";
import { FlowHeader, FlowMain } from "@/components/FlowHeader";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Inscription", robots: { index: false } };

export default async function ConnexionPage({ searchParams }: PageProps<"/connexion">) {
  const sp = await searchParams;
  const next = safeNext(sp.next);
  if (await getUser()) redirect(next);
  const linkError = sp.erreur === "lien";

  return (
    <>
      <FlowHeader step="Compte" />
      <FlowMain>
        <div id="contenu">
          <LoginForm next={next} linkError={linkError} />
        </div>
      </FlowMain>
    </>
  );
}
