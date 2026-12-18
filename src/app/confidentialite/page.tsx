import type { Metadata } from "next";
import { LegalPage, Todo } from "@/components/LegalPage";
import { CONTACT_EMAIL } from "@/lib/brand";

export const metadata: Metadata = { title: "Politique de confidentialité" };

export default function Confidentialite() {
  return (
    <LegalPage title="Politique de confidentialité" updated="18 décembre 2026">
      <h2>Responsable du traitement</h2>
      <p><Todo>Raison sociale</Todo>, <Todo>adresse</Todo>. Contact : <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>

      <h2>Données traitées, finalités et durées</h2>
      <table>
        <thead><tr><th>Données</th><th>Finalité et base légale</th><th>Durée de conservation</th></tr></thead>
        <tbody>
          <tr><td>Email, date d&apos;acceptation des CGV</td><td>Compte et connexion par lien magique, envoi de la vidéo (contrat)</td><td>Jusqu&apos;à la suppression du compte</td></tr>
          <tr><td>Choix « idées de bêtises par email »</td><td>Envoi d&apos;emails (consentement, retirable à tout moment)</td><td>Jusqu&apos;au retrait du consentement</td></tr>
          <tr><td>Photo de la pièce, gros plan du lutin</td><td>Vérification automatique et création de la vidéo (contrat)</td><td>Supprimées automatiquement dès qu&apos;elles ne servent plus : au plus tard 48 h après la livraison, aussitôt après une régénération, 1 h après un échec, 24 h après un parcours abandonné</td></tr>
          <tr><td>Bêtise choisie ou décrite</td><td>Création de la vidéo (contrat)</td><td>Avec la vidéo</td></tr>
          <tr><td>Vidéos et dernière image</td><td>Mise à disposition (contrat)</td><td>30 jours, puis suppression automatique</td></tr>
          <tr><td>Achats (montant, offre, accord d&apos;exécution immédiate)</td><td>Gestion des commandes et obligations comptables (contrat, obligation légale)</td><td>Durée légale ; les justificatifs de paiement sont conservés par Stripe</td></tr>
        </tbody>
      </table>
      <p>Les métadonnées des photos (dont la localisation GPS) sont supprimées dès réception. Les photos sur lesquelles une personne ou un visage apparaît sont refusées et ne sont pas conservées.</p>

      <h2>Sécurité</h2>
      <p>Photos et vidéos sont stockées dans un espace privé, jamais public. Vous n&apos;y accédez que par des liens signés qui expirent au bout de quelques minutes. Les clés d&apos;accès aux services sont conservées uniquement côté serveur.</p>

      <h2>Sous-traitants</h2>
      <table>
        <thead><tr><th>Sous-traitant</th><th>Rôle</th><th>Localisation</th></tr></thead>
        <tbody>
          <tr><td>Vercel Inc.</td><td>Hébergement du site</td><td>États-Unis / UE</td></tr>
          <tr><td>Supabase Inc.</td><td>Base de données, authentification, stockage privé</td><td>UE (<Todo>région</Todo>)</td></tr>
          <tr><td>Stripe Payments Europe Ltd.</td><td>Paiement</td><td>Irlande / États-Unis</td></tr>
          <tr><td>fal.ai (Features &amp; Labels Inc.)</td><td>Génération de la vidéo à partir de la photo</td><td>États-Unis</td></tr>
          <tr><td>Anthropic PBC</td><td>Vérification automatique des photos, traduction de la bêtise</td><td>États-Unis</td></tr>
          <tr><td>Resend Inc.</td><td>Envoi des emails</td><td>États-Unis</td></tr>
          <tr><td><Todo>Hébergeur du worker</Todo></td><td>Montage vidéo (ffmpeg)</td><td><Todo>pays</Todo></td></tr>
        </tbody>
      </table>

      <h2>Transferts hors de l&apos;Union européenne</h2>
      <p>Certains sous-traitants sont situés aux États-Unis. Ces transferts sont encadrés par le cadre de protection des données UE–États-Unis (Data Privacy Framework) lorsque le sous-traitant y adhère, et à défaut par les clauses contractuelles types de la Commission européenne.</p>

      <h2>Vos droits</h2>
      <p>Vous disposez d&apos;un droit d&apos;accès, de rectification, d&apos;effacement, de limitation, d&apos;opposition et de portabilité. Le bouton « Supprimer mon compte et mes données », dans « Mon compte », efface immédiatement vos photos, vidéos et votre compte. Pour toute demande : <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. Vous pouvez aussi saisir la CNIL (cnil.fr).</p>
    </LegalPage>
  );
}
