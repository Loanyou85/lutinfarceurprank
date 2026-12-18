import type { Metadata } from "next";
import { LegalPage, Todo } from "@/components/LegalPage";
import { CONTACT_EMAIL } from "@/lib/brand";
import { PACKS, formatEuros } from "@/lib/packs";

export const metadata: Metadata = { title: "Conditions générales de vente" };

export default function Cgv() {
  return (
    <LegalPage title="Conditions générales de vente" updated="18 décembre 2026">
      <h2>1. Objet</h2>
      <p>
        Les présentes conditions régissent la vente de vidéos créées par intelligence artificielle sur le site Lutin Farceur Prank, édité par{" "}
        <Todo>raison sociale</Todo> (le « Vendeur »), à des consommateurs (l&apos;« Utilisateur »). À partir d&apos;une photo d&apos;une pièce prise par
        l&apos;Utilisateur, le service crée une vidéo de 10 secondes au style « caméra de surveillance » montrant un lutin farceur.
      </p>

      <h2>2. Offres et prix</h2>
      <table>
        <thead><tr><th>Offre</th><th>Crédits</th><th>Prix TTC</th></tr></thead>
        <tbody>
          {PACKS.map((p) => (
            <tr key={p.id}><td>{p.name}</td><td>{p.credits}</td><td>{formatEuros(p.priceCents)}</td></tr>
          ))}
        </tbody>
      </table>
      <p>Les prix sont indiqués en euros, toutes taxes comprises. 1 crédit donne droit à 1 vidéo livrée. Les crédits non utilisés restent sur le compte de l&apos;Utilisateur tant que celui-ci existe ; ils ne sont ni remboursables ni échangeables contre de l&apos;argent, sauf obligation légale.</p>

      <h2>3. Commande et paiement</h2>
      <p>Le paiement s&apos;effectue en ligne par l&apos;intermédiaire de Stripe (carte bancaire, Apple Pay, Google Pay). Le Vendeur n&apos;a jamais accès aux données de carte. La commande est définitive à la confirmation du paiement par Stripe ; la génération de la vidéo ne démarre qu&apos;après cette confirmation.</p>

      <h2>4. Exécution immédiate et droit de rétractation</h2>
      <p>
        La vidéo est un contenu numérique non fourni sur un support matériel. Avant de payer, l&apos;Utilisateur demande expressément
        l&apos;exécution immédiate du contrat et reconnaît perdre son droit de rétractation, conformément à l&apos;article L221-28 13° du Code de la
        consommation. Cet accord est enregistré avec la commande.
      </p>

      <h2>5. Livraison</h2>
      <p>La vidéo est généralement disponible en 3 à 10 minutes. Un email contenant le lien est envoyé dès qu&apos;elle est prête. Elle est téléchargeable au format MP4 (vertical et horizontal) et reste accessible 30 jours, après quoi elle est supprimée automatiquement.</p>

      <h2>6. Échec technique et régénération</h2>
      <ul>
        <li>En cas d&apos;échec technique de la génération, le service relance automatiquement la vidéo (2 fois au maximum) sans débiter de crédit supplémentaire. Si la vidéo ne peut toujours pas être créée, le crédit est rendu.</li>
        <li>Si la vidéo livrée ne convient pas, l&apos;Utilisateur peut la régénérer gratuitement une seule fois, dans les 48 heures suivant la livraison (délai de conservation de la photo).</li>
      </ul>

      <h2>7. Obligations de l&apos;Utilisateur</h2>
      <p>L&apos;Utilisateur photographie uniquement une pièce de son domicile, sans aucune personne ni visage, et s&apos;engage à ne pas détourner le service (contenu choquant, violent, illicite ou portant atteinte aux droits de tiers). Les photos qui ne respectent pas ces règles sont refusées automatiquement.</p>

      <h2>8. Nature des contenus</h2>
      <p>Les vidéos sont créées par intelligence artificielle. Leur rendu peut comporter des imperfections. Elles sont destinées à un usage privé et familial.</p>

      <h2>9. Garanties légales</h2>
      <p>L&apos;Utilisateur bénéficie de la garantie légale de conformité des contenus numériques (articles L224-25-12 et suivants du Code de la consommation). Pour toute réclamation : <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>

      <h2>10. Médiation et droit applicable</h2>
      <p>En cas de litige, l&apos;Utilisateur peut recourir gratuitement au médiateur de la consommation : <Todo>nom et coordonnées du médiateur</Todo>. Les présentes conditions sont soumises au droit français.</p>
    </LegalPage>
  );
}
