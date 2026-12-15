# 🐝 QueenBee — Frontend web

Application web de QueenBee pour les coordinateurs régionaux, les gestionnaires de l'association et les administrateurs : tableau de bord des sites, carte des ruches, visites, récoltes, alertes et supervision DevOps.

Fait partie de la plateforme **QueenBee**, qui aide les coopératives apicoles d'Afrique de l'Ouest et centrale à suivre 400 ruches connectées sur 8 sites, même sans réseau.

| Dépôt | Contenu |
|---|---|
| [queenbee-backend](https://github.com/lahatraR/queenbee-backend) | API Spring Boot, base PostgreSQL/PostGIS, simulateur, infrastructure et déploiement |
| [queenbee-frontend](https://github.com/lahatraR/queenbee-frontend) | Application web Angular |
| [queenbee-mobile](https://github.com/lahatraR/queenbee-mobile) | Application mobile Flutter hors ligne |

📋 Backlog : [Trello QueenBee — Dev & DevOps](https://trello.com/b/lfFjpVWK)

## Stack

- Angular 22 (composants standalone, signals, sans zone.js), TypeScript strict
- SCSS avec les jetons de la charte graphique (`src/styles/_tokens.scss`)
- Polices Poppins et JetBrains Mono hébergées avec l'application, icônes Material Symbols Rounded en SVG
- Vitest pour les tests unitaires, ESLint et Prettier pour la qualité
- À venir : Leaflet / OpenStreetMap pour la carte, client d'API généré depuis le contrat OpenAPI de `queenbee-backend`

## Structure

```
src/
├── app/
│   ├── core/            # Chargé une fois : session, layout (menu par rôle), intercepteurs
│   ├── shared/ui/       # Design system : bouton, badge de statut, carte KPI, icône, logo
│   └── features/        # Un dossier par écran métier, chargé à la demande (lazy)
├── styles/              # Jetons de la charte et styles de base
└── styles.scss
scripts/                 # Outils (génération des icônes)
proxy.conf.mjs           # Redirige /api vers le backend en local
```

Règles : `features` peut utiliser `core` et `shared`, jamais l'inverse ; un composant de `shared/ui` ne connaît pas l'API.

### Droits d'accès par rôle

- Le menu de chaque rôle, dans `src/app/core/layout/navigation.ts`, est la seule liste des droits : un rôle peut ouvrir une page (et ses sous-pages) si elle est dans son menu. Ajouter un écran = l'ajouter au menu du ou des rôles concernés et déclarer sa route dans `app.routes.ts` ; un test vérifie que les deux restent alignés.
- `/` ouvre la première page du menu du rôle. Une page hors du rôle affiche « Accès refusé », une adresse inconnue « Page introuvable ».
- Si l'API refuse une action (403), un message s'affiche en haut de la page.
- Ces règles servent au confort de navigation : la vraie protection des données reste celle du backend.

### Session et sécurité

- Le jeton d'accès reste en mémoire, jamais dans `localStorage`. Le jeton de rafraîchissement est un cookie HttpOnly que le JavaScript ne peut pas lire.
- Après un rechargement de page, l'application restaure la session grâce à ce cookie avant d'afficher la première page.
- Un intercepteur ajoute le jeton aux appels `/api` ; sur une réponse 401, il rafraîchit le jeton une seule fois (même si plusieurs appels échouent ensemble) puis rejoue la requête. Si le rafraîchissement échoue, retour à l'écran de connexion.
- Comptes de démo pour tester : voir le README de `queenbee-backend`.

## Démarrer en local

Prérequis : Node 24 LTS (voir `.nvmrc`) et le backend lancé sur `http://localhost:8080` (voir le README de `queenbee-backend`).

```bash
git clone https://github.com/lahatraR/queenbee-frontend.git
cd queenbee-frontend
git switch develop
npm ci
npm start            # http://localhost:4200
```

En local, le navigateur appelle `/api` sur le port 4200 et le serveur de développement transmet au backend : même origine, donc le cookie de rafraîchissement fonctionne sans CORS. Pour viser un autre backend : `API_URL=http://autre-hote:8080 npm start`.

| Commande | Rôle |
|---|---|
| `npm start` | Serveur de développement avec rechargement |
| `npm run lint` | ESLint puis vérification Prettier (comme la CI) |
| `npm run format` | Formate le code avec Prettier |
| `npm test` / `npm run test:ci` | Tests unitaires (Vitest), en continu ou une seule fois |
| `npm run e2e` | Tests de bout en bout (Playwright, avec Edge) contre le vrai backend : à lancer avec le backend démarré en profil `dev` |
| `npm run build` | Build de production dans `dist/`, avec budgets de taille |
| `npm run icons` | Régénère les icônes après ajout d'un nom dans `scripts/generate-icons.mjs` |

## Branches et environnements

| Branche | Environnement | Déploiement |
|---|---|---|
| `main` | Production | À chaque tag `vX.Y.Z` |
| `preprod` | Préproduction (recette) | À chaque merge |
| `develop` | Développement (intégration) | À chaque merge |

Tout changement passe par une Pull Request relue et une CI verte. Les règles complètes sont dans **[CONTRIBUTING.md](CONTRIBUTING.md)** : à lire avant ta première PR.

## Équipe

Clément · Brice · Aimé-Césaire · Riantsoa — Master 1, INGETIS / ITIS, projet fil rouge 2026-2027.

## Licence

Code publié pour consultation uniquement, tous droits réservés : voir [LICENSE](LICENSE).
