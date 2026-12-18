# Lutin Farceur Prank

Une photo d'une pièce → une vidéo « caméra de surveillance » de 10 secondes où le lutin de Noël s'anime la nuit.

- **Application** : Next.js 16 (App Router) + Tailwind v4, à la racine.
- **Base, connexion, stockage** : Supabase (lien magique, buckets privés).
- **Paiement** : Stripe Checkout. La génération démarre uniquement sur le webhook.
- **Vidéo IA** : fal.ai (Kling O1 reference-to-video, repli automatique Kling 3.0 Pro image-to-video).
- **Analyse photo et bêtise** : Claude (API Anthropic).
- **Montage CCTV** : `worker/`, serveur Node + ffmpeg à déployer séparément (Docker).

## Démarrage local

```bash
npm install
```

```bash
cp .env.example .env.local
```

```bash
npm run dev
```

Vérifications : `npm run typecheck`, `npm test`, `npm run build`.

## Mise en place

### 1. Supabase
1. Créez un projet (région UE), puis exécutez `supabase/migrations/0001_init.sql` dans le SQL Editor. Ce script crée les tables, le RLS, les fonctions de crédits et les buckets privés `uploads`, `videos` et `mascot`.
2. **Authentication > URL configuration** : Site URL = votre domaine. Ajoutez `https://votre-domaine/auth/confirm` aux Redirect URLs.
3. **Authentication > Email templates > Magic link** : remplacez le lien par
   `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email&next={{ .RedirectTo }}`
   et ajoutez le code `{{ .Token }}` dans le texte. Il sert de solution de secours quand le lien s'ouvre dans un autre navigateur.
4. Configurez un SMTP (Resend par exemple), car l'envoi intégré de Supabase est très limité.
5. Mascotte « On vous prête le nôtre » : déposez 3 photos de la poupée dans le bucket `mascot` aux chemins `reference/face.jpg`, `reference/profil.jpg` et `reference/dos.jpg`.
6. Admin : mettez votre email dans `ADMIN_EMAILS` (ou `profiles.is_admin = true`).

### 2. Stripe
- Webhook vers `https://votre-domaine/api/webhooks/stripe`, avec les événements `checkout.session.completed` et `checkout.session.async_payment_succeeded`.
- En local : `stripe listen --forward-to localhost:3000/api/webhooks/stripe`.
- Les prix sont définis dans `src/lib/packs.ts`, donc aucun produit n'est à créer dans Stripe.

### 3. fal.ai
- Clé dans `FAL_KEY`. Les appels passent par la file d'attente avec webhook (`/api/webhooks/fal`, signé HMAC).
- ⚠️ Les noms d'endpoints et de champs (`image_urls`, `elements`, `start_image_url`…) sont regroupés dans `src/lib/fal.ts`. **Vérifiez-les dans la documentation fal du modèle avant la mise en ligne**, car ils n'ont pas pu être confirmés pendant le développement.
- Le modèle principal, le repli auto, le style CCTV et les coûts se changent sans redéploiement depuis `/admin`.

### 4. Worker ffmpeg
```bash
cd worker && docker build -t lutin-worker .
```
Déployez-le (Fly.io, Railway, Render…) avec les variables de `worker/.env.example`. Mettez son URL dans `WORKER_URL` et la même valeur de `WORKER_SECRET` des deux côtés. Les bruitages sont générés au build. Vous pouvez les remplacer par des fichiers CC0 dans `worker/assets/sfx/` (`step.wav`, `bell.wav`, `ambience.wav`).

Test local d'un rendu : `node worker/src/render-cli.mjs entree.mp4 sortie/`.

### 5. Tâche de maintenance
`vercel.json` appelle `/api/cron/maintenance` une fois par jour, ce qui est compatible avec le plan Vercel gratuit (le plan gratuit refuse le déploiement si la fréquence est plus élevée). Les vidéos bloquées sont aussi relancées en direct par l'écran d'attente. Avec Vercel Pro, vous pouvez passer à `*/10 * * * *`. Cette tâche :
- relance les générations bloquées ;
- supprime les photos (48 h après livraison, 1 h après échec, 24 h si parcours abandonné) ;
- supprime les vidéos après 30 jours.

### 6. Pages légales
Complétez les mentions entre crochets surlignées dans `/mentions-legales`, `/cgv` et `/confidentialite` (raison sociale, SIREN, médiateur, hébergeur du worker…).

## Visuels à remplacer
| Fichier | Rôle |
|---|---|
| `public/fond/accueil.webp` | Photo de fond nette de l'accueil (portrait, ≥ 1080 px de large conseillé) |
| `public/fond/flou.webp` | Même photo, en petit (le flou est appliqué en CSS) |
| `public/fond/exemple-cctv.webp` | Image affichée tant qu'il n'y a pas de vidéo d'exemple |
| `public/media/exemple.mp4` (+ `public/media/exemple.jpg`) | Vidéo d'exemple de l'accueil, détectée automatiquement |
| `public/brand/logo.svg` | Logo, détecté automatiquement (sinon logo texte) |
| `public/illustrations/hero.png` | Emplacement réservé |

Après l'ajout d'un fichier détecté automatiquement, relancez `npm run dev` ou `npm run build`.

## Parcours
`/` → `/connexion` → `/creer/[id]/photo` → `/lutin` (facultatif) → `/betise` → `/paiement` → Stripe → `/generation` → `/videos/[id]` (mode révélation).
Autres pages : `/mes-videos`, `/credits`, `/compte` (préférences, suppression du compte) et `/admin`.

## RGPD
- Toutes les clés restent côté serveur.
- Stockage privé uniquement, avec des liens signés de 5 à 60 minutes.
- Les données EXIF/GPS sont supprimées dès l'envoi.
- Les photos avec personne ou visage sont refusées.
- Suppressions automatiques comme décrit ci-dessus, et suppression immédiate du compte depuis `/compte`.
