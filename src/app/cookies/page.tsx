import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Cookies" };

export default function Cookies() {
  return (
    <LegalPage title="Cookies" updated="18 décembre 2026">
      <h2>Cookies indispensables</h2>
      <p>Ils permettent de rester connecté (cookies de session « sb-… » de Supabase) et de mémoriser votre choix sur les cookies. Ils ne nécessitent pas votre accord.</p>
      <h2>Mesure d&apos;audience (facultative)</h2>
      <p>Si un outil de statistiques est activé, il n&apos;est chargé qu&apos;après votre accord. Refuser est aussi simple qu&apos;accepter, et le site fonctionne de la même façon. Votre choix est conservé 6 mois, puis vous est redemandé.</p>
      <h2>Changer d&apos;avis</h2>
      <p>Utilisez le lien « Gérer les cookies » en bas de page à tout moment.</p>
    </LegalPage>
  );
}
