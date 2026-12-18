# 22 — Bourse aux compétences

Chacun déclare ce qu'il sait enseigner (niveau 3 ou 4) et ce qu'il veut apprendre ; l'application suggère des mentors, gère les demandes de mise en relation (expirées au bout de 14 jours), les binômes et le journal de leurs séances. Un mentor n'accepte pas plus d'apprenants que sa capacité.

Application React (TypeScript strict, Vite, React Router, Sass). Les appels à l'API sont **bouchonnés** dans `src/mocks/api.ts` : l'application fonctionne seule, sans backend. Les données de démonstration (`src/mocks/data.ts`) sont en mémoire et réinitialisées à chaque rechargement.

Spécification de l'API : [`project/CLAUDE.md`](../../../CLAUDE.md), §5.22.

## Démarrer

Version de Node : **26.13.1** (fichier `.nvmrc`), avec npm 11.20 ; Vite 8.3, React 19.3 et React Router 8.5.

```bash
nvm use            # lit .nvmrc (nvm install si la version manque)
npm install
npm run dev        # http://localhost:5122
```

| Commande | Effet |
|---|---|
| `npm run dev` | Serveur de développement sur le port 5122 |
| `npm run build` | Vérification TypeScript (strict) puis build Vite dans `dist/` |
| `npm run preview` | Sert le build de `dist/` sur le port 5122 |
| `npm run lint:styles` | Vérifie que la feuille Sass `src/styles/main.scss` compile |

Avec Docker, depuis ce dossier : `docker compose up --build -d` (même port), `docker compose down` pour arrêter.

## Comptes de démonstration

Rappelés sur la page de connexion (bouton « Utiliser »).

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

## Endpoints bouchonnés

Mêmes routes, DTO, règles métier et format d'erreur que l'API Spring Boot.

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
├── pages/            # une page par route
├── mocks/api.ts      # API bouchonnée (mockApi)
├── mocks/data.ts     # données de démonstration
└── styles/main.scss  # feuille de style unique
```
