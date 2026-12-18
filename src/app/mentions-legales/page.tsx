import type { Metadata } from "next";
import { LegalPage, Todo } from "@/components/LegalPage";
import { CONTACT_EMAIL } from "@/lib/brand";

export const metadata: Metadata = { title: "Mentions légales" };

export default function MentionsLegales() {
  return (
    <LegalPage title="Mentions légales" updated="18 décembre 2026">
      <h2>Éditeur du site</h2>
      <p>
        <Todo>Raison sociale</Todo>, <Todo>forme juridique</Todo> au capital de <Todo>montant</Todo> €<br />
        Siège : <Todo>adresse</Todo><br />
        RCS <Todo>ville</Todo> <Todo>numéro</Todo> · SIREN <Todo>numéro</Todo> · TVA intracommunautaire <Todo>numéro</Todo><br />
        Directeur de la publication : <Todo>nom</Todo><br />
        Contact : <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
      </p>
      <h2>Hébergement</h2>
      <p>
        Site : Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis.<br />
        Base de données et stockage des fichiers : Supabase Inc. (serveurs situés dans l&apos;Union européenne, région <Todo>région choisie</Todo>).<br />
        Serveur de montage vidéo : <Todo>hébergeur du worker</Todo>.
      </p>
      <h2>Propriété intellectuelle</h2>
      <p>
        Les textes, la marque « Lutin Farceur Prank », le logo et la mascotte sont protégés. Toute reproduction sans autorisation est
        interdite. Les vidéos générées pour vous vous sont destinées pour un usage privé et familial.
      </p>
      <h2>Contenus générés par intelligence artificielle</h2>
      <p>Les vidéos sont créées par intelligence artificielle à partir des photos fournies par l&apos;utilisateur. Cette information figure sur la page de la vidéo et dans les métadonnées du fichier.</p>
    </LegalPage>
  );
}
