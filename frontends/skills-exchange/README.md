# 22 — Bourse aux compétences

Chacun déclare ce qu'il sait enseigner (niveau 3 ou 4) et ce qu'il veut apprendre ; l'application suggère des mentors, gère les demandes de mise en relation (expirées au bout de 14 jours), les binômes et le journal de leurs séances. Un mentor n'accepte pas plus d'apprenants que sa capacité.

Application React (TypeScript strict, Vite, React Router, Sass). En fonctionnement normal, l'application envoie ses appels au backend Spring Boot sur `http://localhost:8080`. Le mock de `src/mocks/api.ts` est conservé pour isoler les tests E2E. Les données du mock sont en mémoire et se réinitialisent à chaque rechargement.

Spécification de l'API : [`project/CLAUDE.md`](../../../CLAUDE.md), §5.22.

## Démarrer

Version de Node : **26.13.1** (fichier `.nvmrc`), avec npm 11.20 ; Vite 8.3, React 19.3 et React Router 8.5.

```bash
nvm use            # lit .nvmrc (nvm install si la version manque)
npm install
npm run dev        # mode API, http://localhost:5122
```

Le backend doit être démarré séparément et accessible sur le port 8080. Le proxy Vite relaie les routes `/api` vers ce backend. La configuration `api` est définie dans `.env.api`.

| Commande | Effet |
|---|---|
| `npm run dev` | Serveur de développement en mode API sur le port 5122 |
| `npm run dev:mock` | Lance l'application avec le mock, pour les tests ou une démonstration sans backend |
| `npm run build` | Vérification TypeScript (strict) puis build Vite en mode API dans `dist/` |
| `npm run preview` | Sert le build de `dist/` sur le port 5122 |
| `npm run storybook` | Ouvre les composants UI dans Storybook sur le port 6006 |
| `npm run build-storybook` | Construit la bibliothèque de stories |
| `npm run lint:styles` | Vérifie que la feuille Sass `src/styles/main.scss` compile |

La démarche de refactoring, les choix et les vérifications sont détaillés dans [DEMARCHE.md](./DEMARCHE.md).

Avec Docker, depuis ce dossier : `docker compose up --build -d` (même port), `docker compose down` pour arrêter.

## Comptes de démonstration

Affichés sur la page de connexion (bouton « Utiliser »). En mode API, le bouton remplit le formulaire mais la connexion est vérifiée par le backend. Ces comptes de démonstration ne sont pas créés automatiquement dans la base du backend; seuls les comptes qui y existent peuvent s'y connecter.

| E-mail | Mot de passe | Rôle |
|---|---|---|
| admin@example.com | admin123 | ADMIN |
| mona@example.com | mona123 | USER — experte React (1 place restante) |
| max@example.com | max123 | USER — mentor SQL et Java |
| alice@example.com | alice123 | USER — apprend React avec Mona |
| bob@example.com | bob123 | USER — cherche un mentor |

## Routes

Toutes les routes, sauf `/login`, exigent d'être connecté. Les routes **ADMIN** redirigent un utilisateur simple vers l'accueil.

| Route | Page | Accès | Description |
|---|---|---|---|
| `/login` | `LoginPage` | Public | Connexion |
| `/` | `FindMentorPage` | Connecté | Mentors suggérés pour une compétence, demande de mise en relation |
| `/requests` | `RequestsPage` | Connecté | Demandes envoyées et reçues ; acceptation ou refus |
| `/pairs` | `PairsPage` | Connecté | Binômes et journal des séances |
| `/profile` | `SkillsProfilePage` | Connecté | Compétences proposées, recherchées et capacité |
| `/stats` | `StatsPage` | ADMIN | Compétences les plus demandées, mentors les plus sollicités |
| `/users` | `UsersPage` | ADMIN | Recherche, pagination et CRUD des comptes utilisateurs |

## Routes API utilisées

En mode normal, le client HTTP appelle directement les routes ci-dessous. Le mode mock reprend ces routes pour les tests E2E.

- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/skills/catalog`
- `GET /api/skills/profile/me`
- `PUT /api/skills/profile/me` — niveau ≥ 3 pour enseigner, capacité 1 à 5
- `GET /api/skills/suggestions?skillId=` — niveau ≥ 3, places restantes, jamais soi-même
- `POST /api/skills/requests` — pas soi-même, une demande ou un binôme actif par compétence
- `GET /api/skills/requests?box=sent|received`
- `POST /api/skills/requests/{id}/accept` — mentor, dans la limite de sa capacité
- `POST /api/skills/requests/{id}/decline` — mentor
- `GET /api/skills/pairs/me`
- `POST /api/skills/pairs/{id}/sessions` — binôme actif
- `POST /api/skills/pairs/{id}/end`
- `GET /api/skills/admin/stats` — ADMIN

## Organisation

```
src/
├── main.tsx          # point d'entrée
├── App.tsx           # contexte d'authentification, en-tête, routes
├── pages/            # une page par route, composée sans classes de présentation
├── components/ui/    # composants, styles Sass et stories Storybook
├── api/              # client HTTP, contrat, session et comptes affichés sur login
├── mocks/api.ts      # faux serveur utilisé par le mode mock et les tests E2E
├── mocks/data.ts     # données en mémoire utilisées par le faux serveur
└── styles/           # tokens et styles globaux de base
```
