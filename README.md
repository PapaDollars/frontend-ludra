# LUDRA HOME — Frontend (V2.1)

Plateforme sociale transactionnelle : **immobilier**, **placement du personnel** et **autres services** au Cameroun.
Next.js 15 (App Router) · React 18 · TypeScript · Tailwind CSS · NextAuth v4.

## Démarrer

```bash
cp .env.example .env    # puis renseigner NEXTAUTH_SECRET
npm install
npm run dev             # http://localhost:3000
```

## Mode mock / API réelle

Chaque écran V2.1 passe par un service typé (`src/services/`) qui fonctionne en trois modes :

| `NEXT_PUBLIC_USE_MOCKS` | Comportement |
|---|---|
| absent ou `true` | Données de démo (`src/mocks/`), latence simulée, état gardé dans le `localStorage` du navigateur |
| `mixed` | Routes déjà livrées par le backend en réel, toutes les autres en démo (tests internes) |
| **`false`** (production) | Routes livrées en réel ; les autres ne montrent **jamais** de démo : lecture → résultat vide, fiche → « introuvable », action → « Cette fonctionnalité arrive bientôt. » |

La liste des routes livrées est dans [`src/lib/liveEndpoints.ts`](src/lib/liveEndpoints.ts). Le client API (`src/lib/api.ts`) refuse les autres routes, et `withMock` applique la règle du mode (démo en `mixed`, `notLivePolicy` en `false`) — aucun service n'est à modifier. Quand le backend livre un endpoint, **ajouter sa ligne dans `liveEndpoints.ts`**.

En production, seuls les référentiels et chiffres listés dans `DEMO_ROUTES` restent en démo (catégories de services et nombre de prestataires publics, préférences de notification) : jamais de personne, d’annonce ni d’avis fictifs. Le back-office n’utilise jamais la démo. Autres règles du mode `false` :
- feed, fiches annonces et recherche immobilier : les annonces V1 (`properties`) servies en lecture seule par le backend ;
- publication : seul le profil Personnel est proposé, les autres types affichent « Bientôt disponible » (`TypeStep.tsx`) ;
- Mon compte : compteurs reconstitués depuis `/me/counters`, `/conversations` et `/subscriptions/me` tant que `/me/overview` n'existe pas (`account.service.ts`).

En mode `mixed`, chaque objet reste sur la source qui l'a créé : les identifiants de démo utilisent un tiret (`pay-…`, `dr-…`, `cv-…`, `l-001`, `s-001`), ceux du backend un tiret bas ou un id Firebase.

## Paiements désactivés (V1)

Les paiements sont en attente pour la première version publique. `NEXT_PUBLIC_PAYMENTS_ENABLED` (voir [`src/lib/features.ts`](src/lib/features.ts)) les masque sans supprimer le code :

| `NEXT_PUBLIC_PAYMENTS_ENABLED` | Comportement |
|---|---|
| absent ou `false` | Pages forfaits, abonnements, Paiements & reçus et admin Paiements redirigées ; liens, tuiles et bouton WhatsApp payant masqués ; contact des candidats ouvert à tout compte connecté ; shortlist proposée seulement aux comptes qui y ont déjà droit |
| `true` | Tous les parcours de paiement d'origine |

Pour réactiver : passer la variable à `true` puis rebuilder (variable `NEXT_PUBLIC_*` figée au build). Les points désactivés se retrouvent avec `grep -rn PAYMENTS_ENABLED src`.

Le backend implémente le contrat décrit dans **[`docs/API_CONTRACT_V2.1.md`](docs/API_CONTRACT_V2.1.md)** ; les types de référence sont dans `src/types/`.
Pour repartir de données de démo propres : vider le `localStorage` (clés `ludra.mock.*`).

Scénarios de démo utiles :
- paiement Mobile Money : confirmé ~6 s après la demande ; un numéro finissant par `0000` simule un échec ;
- certification : un fichier nommé `*flou*` provoque un rejet ;
- back-office : se connecter avec un compte de rôle `admin` / `proprietaire`.

## Langues (français par défaut, anglais)

- Le **français est la langue par défaut pour tout le monde** (la langue du navigateur est ignorée) ; l'anglais s'active avec le bouton FR/EN et le choix est retenu (`localStorage`).
- **Textes de l'interface** : `src/language/{fr,en}/*.json`, un fichier par zone (`feed.json` → `t('feed.…')`, `components.json` → `t('ui.…')`, `translate.json` = clés communes). Aucun appel réseau, aucun coût.
  `npm run i18n:check` vérifie que français et anglais ont les mêmes clés et que chaque `t('…')` du code existe.
- Hors composant React : `tr('clé')`, `refLabel()` (référentiels du backend : types de bien, métiers…) et les formats de `src/utilis/format.ts` (dates, nombres) suivent la langue courante.
- Messages d'erreur de l'API : le backend répond en français ; en anglais, `localizeApiMessage` (`src/lib/api.ts`) affiche le texte du code métier (`errors.code.*`) ou du statut HTTP.
- **Contenus publiés** (annonces, profils, avis, messages) : traduits par le backend (Google Cloud Translation) via `src/components/ui/TranslatedText.tsx`. Interface en anglais : traduction automatique des annonces/profils ; en français : lien « Traduire ». Messages privés : toujours à la demande.
- Le serveur rend en français ; l'anglais est appliqué après l'hydratation (`src/providers/I18n-provider.tsx`). Les titres d'onglet (`metadata`) restent en français.

## Organisation

```
src/
  app/                 routes (App Router) — pages fines qui rendent une vue
  views/               écrans : auth, feed, search, listing, messages, publish, certification,
                       subscriptions, reviews, personnel, services, account, admin, static
  components/       shell (header, rails, nav basse), ui (Modal, Form, Pill…), payment,
                       plans, reviews, report, notifications, admin
  services/         accès API (mock ou réel)
  mocks/               données et règles de démo
  types/            contrat de données
  lib/                 api (fetch + refresh token), mock, searchFilters, permissions…
docs/
  V2.1_ROADMAP.md      étapes, routes, anciennes routes supprimées (redirections dans next.config.ts)
  API_CONTRACT_V2.1.md contrat frontend ⇄ backend
```

Responsive : mobile ≤ 767 px (nav basse), tablette, desktop ≥ 1200 px (`desk:`, rails latéraux).
Les modales deviennent des bottom sheets sur mobile (`components/ui/Modal.tsx`).

## Scripts

| Commande | Rôle |
|---|---|
| `npm run dev` | serveur de développement (Turbopack) |
| `npm run build` | build de production |
| `npm run lint` | ESLint |
| `npx tsc --noEmit` | vérification des types |
