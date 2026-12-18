# Plateforme API + mini-applications — EPITA MTI

Une API Spring Boot unique (authentification, utilisateurs, API des 56 mini-applications) et une application React par mini-application. Les fronts sont **bouchonnés** : ils n'appellent jamais le backend et fonctionnent seuls.

La spécification qui fait foi est dans [`../CLAUDE.md`](../CLAUDE.md) (§5 pour les API de chaque projet).

## Lancement

Prérequis : Docker (avec Docker Compose). Trois façons de lancer, chacune depuis son dossier :

| Quoi | Commande | Services |
|---|---|---|
| Backend | `cd backend && docker compose up --build -d` | `db` + `backend` |
| Tous les fronts | `cd frontends && docker compose up --build -d` | les 56 fronts |
| Un seul front | `cd frontends/<application> && docker compose up --build -d` | ce front |

Avant le premier lancement du backend :

```bash
cd backend
cp .env.example .env      # puis adapter les mots de passe et JWT_SECRET
```

- **`-d`** rend la main au terminal ; sans lui, la commande reste au premier plan pour afficher les logs, ce qui est normal.
- **Les fronts sont indépendants du backend** : inutile de lancer `backend/` pour travailler sur un front.
- **Un front seul et tous les fronts publient le même port** : arrêtez l'un avant de lancer l'autre.
- **Port 5432** — si un PostgreSQL tourne déjà sur votre machine, `localhost:5432` pointe vers lui et non vers la base Docker.

Le premier build télécharge les dépendances Maven et npm : comptez quelques minutes.

## Lister les applications lancées

| Commande | Où la lancer | Affiche |
|---|---|---|
| `docker compose ls` | n'importe où | les piles Compose actives : `backend`, `frontends` ou le nom d'un front (`quiz`…) |
| `docker compose ps` | dans le dossier d'une pile | ses conteneurs, leur état (`running`, `healthy`…) et leurs ports |
| `docker ps` | n'importe où | tous les conteneurs Docker qui tournent |
| `docker compose logs -f [service]` | dans le dossier d'une pile | les logs en continu (`Ctrl+C` pour quitter) |

## Arrêter les applications

Depuis le dossier de la pile (`backend/`, `frontends/` ou `frontends/<application>/`) :

| Commande | Effet | Données de la base |
|---|---|---|
| `docker compose stop` | met en pause les conteneurs ; `docker compose start` les relance | conservées |
| `docker compose down` | supprime les conteneurs et le réseau | conservées |
| `docker compose down -v` | supprime aussi les volumes | **effacées** |

Pour arrêter une pile sans aller dans son dossier, nommez-la : `docker compose -p backend down` (le nom vient de `docker compose ls`). Si la pile tourne au premier plan (lancée sans `-d`), `Ctrl+C` l'arrête.

## Réinitialiser la base de données

La base vit dans le volume Docker `backend_pgdata`. Le supprimer remet tout à zéro :

```bash
cd backend
docker compose down -v      # supprime conteneurs + volume backend_pgdata
docker compose up -d        # base vide : Flyway rejoue les migrations V1 → V12
```

- **Au redémarrage**, l'API recrée l'administrateur à partir de `ADMIN_EMAIL` / `ADMIN_PASSWORD` du `.env`. Tous les autres utilisateurs et toutes les données des applications sont perdus.
- **Changer `POSTGRES_PASSWORD` ou `POSTGRES_USER` dans `.env`** n'a aucun effet sur une base déjà créée : il faut la réinitialiser.
- **Les fronts n'ont pas de base** : leurs données bouchonnées sont en mémoire et se réinitialisent à chaque rechargement de la page.

## Simulation de latence et de pannes

Pour tester les états de chargement et la gestion d'erreurs d'un front branché sur l'API (spinner, message, réessai, retour à la connexion), un ADMIN peut ralentir l'API ou la faire échouer, sans toucher au code. Le réglage est en mémoire : il repart à zéro à chaque redémarrage du backend.

| Réglage | Valeurs | Routes concernées |
|---|---|---|
| Latence | `NORMAL` (aucune), `LOW` (1 s), `MEDIUM` (10 s), `HIGH` (60 s) | tout `/api/**` sauf `/api/simulation/**` |
| Pannes | `NONE`, `FIXED` (code choisi), `RANDOM` (code tiré au hasard) + `rate` de 1 à 100 % | uniquement les mini-applications, jamais `/api/auth/**`, `/api/users/**`, `/api/simulation/**` |

Codes autorisés : 400, 401, 403, 404, 409, 422, 429, 500, 502, 503. Une réponse en panne suit le format d'erreur habituel avec `code: "SIMULATED_ERROR"`, porte l'en-tête `X-Simulated-Failure: true` (et `Retry-After: 5` en 429 / 503), et la requête n'est pas traitée. Avec de la latence, les réponses portent `X-Simulated-Latency: <niveau>`. Une requête sans jeton valide reçoit toujours le vrai 401.

```bash
# jeton ADMIN
TOKEN=$(curl -s localhost:8080/api/auth/login -H 'Content-Type: application/json' \
  -d '{"email":"admin@example.com","password":"change-me"}' | sed 's/.*"accessToken":"\([^"]*\)".*/\1/')

# état courant
curl -s localhost:8080/api/simulation -H "Authorization: Bearer $TOKEN"

# 1 s de latence sur chaque requête
curl -s -X PUT localhost:8080/api/simulation/latency -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' -d '{"level":"LOW"}'

# toutes les requêtes des mini-applications en 503
curl -s -X PUT localhost:8080/api/simulation/failure -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' -d '{"mode":"FIXED","status":503}'

# API instable : environ 3 requêtes sur 10 en erreur, code au hasard
curl -s -X PUT localhost:8080/api/simulation/failure -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' -d '{"mode":"RANDOM","rate":30}'

# couper les pannes seulement
curl -s -X PUT localhost:8080/api/simulation/failure -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' -d '{"mode":"NONE"}'

# tout remettre à zéro (NORMAL + NONE)
curl -s -X DELETE localhost:8080/api/simulation -H "Authorization: Bearer $TOKEN"
```

- **`HIGH` (60 s)** : certains proxys et clients HTTP coupent la connexion vers 60 s. Prévoir un timeout côté front supérieur à 60 s, ou traiter ce cas comme une erreur réseau.
- Chaque changement de réglage est journalisé en `WARN` avec l'e-mail de l'ADMIN : `docker compose logs backend | grep Simulation`.
- Les mêmes réglages sont disponibles dans Swagger UI, tag **Simulation**.

## Documentation Swagger

http://localhost:8080/swagger-ui.html suffit pour écrire un front : chaque opération décrit ses règles métier et ses droits d'accès, liste ses codes de réponse (400, 401, 403, 404, 409 avec les `code` métier possibles), et chaque champ de requête porte sa description, un exemple et ses contraintes (obligatoire, longueur, bornes, format). Les erreurs suivent un schéma unique `ErrorResponse` ; en 400, `fields` donne un message par champ, en français.

Bouton *Authorize* : coller le `accessToken` renvoyé par `POST /api/auth/login` (sans `Bearer`). Un test d'intégration (`OpenApiContractTest`) échoue si une opération ou un champ de requête n'est pas documenté.

## Ports

| Service | URL | Description |
|---|---|---|
| `backend` | http://localhost:8080/swagger-ui.html | API + documentation Swagger |
| `db` | `localhost:5432` | PostgreSQL 16 (volume `backend_pgdata`) |
| `front-mood-tracker` | http://localhost:5101 | 1 — Mood Tracker |
| `front-polls` | http://localhost:5102 | 2 — Vote & Sondages |
| `front-idea-box` | http://localhost:5103 | 3 — Boîte à idées |
| `front-library` | http://localhost:5104 | 4 — Bibliothèque d'équipe |
| `front-carpool` | http://localhost:5105 | 5 — Covoiturage |
| `front-quiz` | http://localhost:5106 | 6 — Quiz d'équipe |
| `front-goals` | http://localhost:5107 | 7 — Suivi d'objectifs |
| `front-secret-santa` | http://localhost:5108 | 8 — Secret Santa |
| `front-events` | http://localhost:5109 | 9 — Événements / Afterwork |
| `front-canteen` | http://localhost:5110 | 10 — Cantine / Menu de la semaine |
| `front-inventory` | http://localhost:5111 | 11 — Inventaire de matériel |
| `front-quotes` | http://localhost:5112 | 12 — Devis & catalogue |
| `front-rooms` | http://localhost:5113 | 13 — Réservation de salles |
| `front-leaves` | http://localhost:5114 | 14 — Gestion des congés |
| `front-expenses` | http://localhost:5115 | 15 — Notes de frais |
| `front-helpdesk` | http://localhost:5116 | 16 — Helpdesk |
| `front-kanban` | http://localhost:5117 | 17 — Kanban d'équipe |
| `front-pomodoro` | http://localhost:5118 | 18 — Pomodoro partagé |
| `front-timesheets` | http://localhost:5119 | 19 — Feuilles de temps |
| `front-onboarding` | http://localhost:5120 | 20 — Onboarding |
| `front-directory` | http://localhost:5121 | 21 — Trombinoscope |
| `front-skills-exchange` | http://localhost:5122 | 22 — Bourse aux compétences |
| `front-training` | http://localhost:5123 | 23 — Formations internes |
| `front-kudos` | http://localhost:5124 | 24 — Mur de kudos |
| `front-classifieds` | http://localhost:5125 | 25 — Annonces internes |
| `front-vehicles` | http://localhost:5126 | 26 — Véhicules de service |
| `front-parking` | http://localhost:5127 | 27 — Parking d'entreprise |
| `front-group-order` | http://localhost:5128 | 28 — Commande groupée |
| `front-farewell` | http://localhost:5129 | 29 — Cagnotte de départ |
| `front-tournament` | http://localhost:5130 | 30 — Tournoi de baby-foot |
| `front-on-call` | http://localhost:5131 | 31 — Planning d'astreintes |
| `front-supplies` | http://localhost:5132 | 32 — Fournitures de bureau |
| `front-recruitment` | http://localhost:5133 | 33 — Recrutement |
| `front-referral` | http://localhost:5134 | 34 — Cooptation |
| `front-appraisals` | http://localhost:5135 | 35 — Entretiens annuels |
| `front-enps` | http://localhost:5136 | 36 — Baromètre eNPS |
| `front-knowledge-base` | http://localhost:5137 | 37 — Base de connaissances |
| `front-invoicing` | http://localhost:5138 | 38 — Facturation & relances |
| `front-fitness` | http://localhost:5139 | 39 — Cours de sport |
| `front-volunteering` | http://localhost:5140 | 40 — Bénévolat & mécénat |
| `front-licenses` | http://localhost:5141 | 41 — Licences logicielles |
| `front-badges` | http://localhost:5142 | 42 — Badges & gamification |
| `front-retro` | http://localhost:5143 | 43 — Rétrospective agile |
| `front-birthdays` | http://localhost:5144 | 44 — Anniversaires |
| `front-form-builder` | http://localhost:5145 | 45 — Constructeur de formulaires |
| `front-team-budget` | http://localhost:5146 | 46 — Budget d'équipe |
| `front-defenses` | http://localhost:5147 | 47 — Soutenances |
| `front-access-requests` | http://localhost:5148 | 48 — Demandes d'accès |
| `front-jargon` | http://localhost:5149 | 49 — Jargon |
| `front-meeting-planner` | http://localhost:5150 | 50 — Planificateur de réunions |
| `front-grades` | http://localhost:5151 | 51 — Notes & bulletins |
| `front-timetable` | http://localhost:5152 | 52 — Emploi du temps |
| `front-attendance` | http://localhost:5153 | 53 — Absences |
| `front-association` | http://localhost:5154 | 54 — Association |
| `front-ticketing` | http://localhost:5155 | 55 — Billetterie |
| `front-crm` | http://localhost:5156 | 56 — Mini-CRM |

## Comptes de démonstration

### Backend

Au premier démarrage, si aucun administrateur actif n'existe, l'API en crée un à partir de `ADMIN_EMAIL` / `ADMIN_PASSWORD` (`.env`). Avec `.env.example` : **admin@example.com / change-me**. Les autres utilisateurs se créent via `POST /api/users` (Swagger, bouton *Authorize* avec le jeton renvoyé par `POST /api/auth/login`).

### Fronts (données en mémoire, réinitialisées à chaque rechargement)

Les identifiants sont rappelés sur la page Connexion de chaque application (bouton « Utiliser »).

| Compte | Mot de passe | Rôle |
|---|---|---|
| admin@example.com | admin123 | ADMIN (toutes les applications) |
| alice@example.com | alice123 | USER |
| bob@example.com | bob123 | USER |
| chloe@example.com | chloe123 | USER |
| marc@example.com | marc123 | USER, manager d'Alice et Bob (Suivi d'objectifs) |
| david@example.com, emma@example.com | david123, emma123 | USER (Secret Santa, Événements) |

À partir du projet 12, chaque application a ses propres comptes de démonstration (rôles applicatifs compris : `TEACHER`, `BOARD`, `SALES`, `SCANNER`…), listés sur sa page Connexion et dans son `README.md` ; **admin@example.com / admin123** existe partout.

## Développement

### Backend

```bash
cd backend
mvn verify            # compile + tests (JUnit 5, Testcontainers : Docker doit tourner)
```

Java 21 requis. Sans Java 21 en local, lancer Maven dans un conteneur :

```bash
docker run --rm -v "$PWD/backend":/app -w /app -v "$HOME/.m2":/root/.m2 \
  -v /var/run/docker.sock:/var/run/docker.sock -e TESTCONTAINERS_HOST_OVERRIDE=host.docker.internal \
  -e TESTCONTAINERS_RYUK_DISABLED=true maven:3.9-eclipse-temurin-21 mvn verify
```

Organisation : `config/` (sécurité, JWT, OpenAPI), `common/` (erreurs, pagination), `auth/`, `user/` (dont la règle « il reste toujours un admin »), `simulation/` (latence et pannes simulées), puis un package par mini-application dans `apps/` (`controller/`, `service/`, `repository/`, `entity/`, `dto/`). Une migration Flyway par application (`V1__init_users.sql` → `V57__crm.sql`).

### Fronts

```bash
cd frontends/<application>
nvm use               # version de Node fixée par .nvmrc (26.13.1, npm 11.20)
npm install
npm run dev           # http://localhost:51xx
npm run build         # vérification TypeScript (strict) + build Vite
npm run lint:styles   # vérifie que la feuille Sass compile
```

Chaque application a son propre `README.md` : présentation, routes, endpoints bouchonnés, comptes de démonstration. Chaque application : pages dans `src/pages/`, appels bouchonnés dans `src/mocks/api.ts` (mêmes routes, DTO, règles métier et format d'erreur que l'API), données dans `src/mocks/data.ts`, une seule feuille de style `src/styles/main.scss`.
