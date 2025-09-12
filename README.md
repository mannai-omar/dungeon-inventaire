# Dungeon Inventaire IT

Plateforme web de gestion d'inventaire des infrastructures informatiques de **Dungeon**
(centres de données, armoires, unités, serveurs, baies de stockage, disques et équipements réseau).

Projet réalisé dans le cadre d'un stage d'ingénieur chez Dungeon (16 juillet – 30 septembre 2025),
selon la méthode Scrum en quatre sprints.

## Avancement

| Sprint | Contenu | Statut |
|---|---|---|
| Sprint 0 | Authentification SSO (Auth0 : Google, GitHub), sessions, profil | ✅ |
| Sprint 1 | Datacenters (carte) et armoires (vue 3D) | ✅ |
| Sprint 2 | Unités et équipements (serveurs, baies, disques, réseau) | ✅ |
| Sprint 3 | Journal d'audit | ⏳ |

## Architecture

```mermaid
flowchart LR
    U[Navigateur] -->|HTTPS| F[Next.js 14<br/>SSR + proxy BFF]
    F -->|OIDC| A[Auth0<br/>Google · GitHub]
    F -->|REST + JWT Bearer| B[Spring Boot<br/>OAuth2 Resource Server]
    B -->|JPA / Hibernate| D[(PostgreSQL)]
    B -.->|JWKS| A
```

- Le **frontend** s'authentifie auprès d'Auth0 (Authorization Code Flow). Le jeton d'accès est conservé
  dans la session chiffrée côté serveur Next.js : les pages (Server Components) et le proxy
  `/api/proxy/*` l'ajoutent aux appels du backend. Il n'est jamais exposé au navigateur (pattern BFF).
- Le **backend** valide chaque JWT (signature RS256 via JWKS, émetteur, audience) et exige le rôle `ADMIN`.
  L'administrateur est provisionné à partir des claims du jeton.
- Une **session applicative** est ouverte au retour d'Auth0 (`POST /api/auth/sessions`) ; elle est
  révocable depuis la page Profil (en-tête `X-Session-Id` vérifié à chaque requête).

## Fonctionnalités

- **Centres de données** : liste avec recherche, carte de localisation (coordonnées GPS), fiche détaillée,
  création / modification / suppression (refusée tant que le site contient des armoires).
- **Armoires** : liste filtrable (centre de données, état) avec taux d'occupation, formulaires, et
  **vue 3D interactive** de 42 unités (rotation, zoom, clic) : bleu = occupée, gris = libre,
  jaune = aperçu, orange = sélection.
- **Unités** : création avec aperçu 3D en temps réel de la position choisie, modification, suppression
  (l'équipement installé est détaché), panneau de détail avec l'équipement installé.
- **Serveurs** : tableau triable et filtrable, indicateurs, affectation à une unité libre
  (datacenter → armoire → unité), détail de l'affectation et détachement.
- **Baies de stockage et disques** : niveau RAID, taux d'occupation, association / dissociation des disques
  avec contrôle de capacité (verrou pessimiste côté serveur), état de santé des disques.
- **Équipements réseau** : cartes (switch, routeur, modem, point d'accès) et panneau de filtres avancés
  (type, statut, centre de données).

### Règles d'intégrité

Vérifiées dans les formulaires (Zod) puis par le backend (services + contraintes PostgreSQL) :
position unique dans une armoire, un équipement au plus par unité, capacité des baies, références uniques,
suppression d'un datacenter refusée tant qu'il contient des armoires.

Voir aussi [docs/specification.md](docs/specification.md) et [docs/conception.md](docs/conception.md).

## Stack

| Couche | Technologies |
|---|---|
| Frontend | Next.js 14 (App Router), TypeScript, Tailwind CSS, shadcn/ui, React Hook Form + Zod |
| Visualisation | Three.js (React Three Fiber), Leaflet / OpenStreetMap |
| Backend | Java 21, Spring Boot 3, Spring Security (OAuth2 Resource Server), Spring Data JPA |
| Données | PostgreSQL, Flyway |
| Identité | Auth0 (SSO, OAuth 2.0, OpenID Connect, JWT) |
| Outils | Swagger (OpenAPI), Git / GitHub |

## Démarrage rapide (mode développement, sans Auth0)

Prérequis : Java 21, Maven 3.9+, Node.js 20+, PostgreSQL 15+.

```bash
# 1. Base de données
createuser -P dungeon            # mot de passe : dungeon
createdb -O dungeon dungeon_inventaire

# 2. Backend (profil dev : jetons HS256 signés localement)
cd backend
mvn spring-boot:run -Dspring-boot.run.profiles=dev
# Swagger UI : http://localhost:8080/swagger-ui.html
# Tests : mvn test

# 3. Frontend
cd frontend
cp .env.example .env.local       # puis AUTH_MODE=dev
npm install
npm run dev                      # http://localhost:3000
```

En mode `dev`, la page de connexion propose des comptes de démonstration et Flyway charge des données
de démonstration (`backend/src/main/resources/db/demo`). Le secret `DEV_JWT_SECRET`
doit être identique côté frontend et backend (`app.security.dev-jwt-secret`).
**Ne jamais utiliser ce mode en production.**

## Configuration Auth0

1. **Application** de type *Regular Web Application* (frontend) :
   - Allowed Callback URLs : `http://localhost:3000/api/auth/callback`
   - Allowed Logout URLs : `http://localhost:3000/login`
   - Allowed Web Origins : `http://localhost:3000`
2. **API** (backend) : identifiant `https://api.inventaire.dungeon.tn`, algorithme RS256.
3. **Connexions** : activer uniquement `google-oauth2` et `github` pour l'application.
4. **Action** *Post Login* ajoutant le nom, l'e-mail et les rôles au jeton d'accès :

```js
exports.onExecutePostLogin = async (event, api) => {
  const ns = "https://dungeon.tn/";
  api.accessToken.setCustomClaim(ns + "email", event.user.email);
  api.accessToken.setCustomClaim(ns + "name", event.user.name);
  api.accessToken.setCustomClaim(ns + "roles", event.authorization?.roles ?? []);
};
```

5. Créer le rôle `ADMIN` et l'attribuer aux administrateurs de l'inventaire.

Variables d'environnement :

| Service | Variable | Description |
|---|---|---|
| Backend | `AUTH0_ISSUER_URI` | `https://<tenant>.eu.auth0.com/` |
| Backend | `AUTH0_AUDIENCE` | Identifiant de l'API |
| Backend | `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` | Connexion PostgreSQL |
| Frontend | `AUTH0_*` | Voir [`frontend/.env.example`](frontend/.env.example) |
| Frontend | `BACKEND_URL` | URL interne du backend |

## Organisation du dépôt

```
backend/    API Spring Boot (Controller → Service → Repository)
frontend/   Application Next.js (App Router)
docs/       Spécification et conception
```

| Branche | Rôle |
|---|---|
| `main` | Versions stables, livrées à la fin de chaque sprint (tags `v0.x`) |
| `develop` | Branche d'intégration |
| `feature/*` | Une branche par fonctionnalité, fusionnée une fois testée |

Les messages de commit suivent [Conventional Commits](https://www.conventionalcommits.org/).
