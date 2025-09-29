# Dungeon Inventaire IT

Plateforme web de gestion d'inventaire des infrastructures informatiques de **Dungeon** :
centres de données, armoires, unités, serveurs, baies de stockage, disques et équipements réseau,
avec authentification unique (SSO), visualisation 3D des armoires et journal d'audit.

Projet réalisé dans le cadre d'un stage d'ingénieur chez Dungeon (16 juillet – 30 septembre 2025),
selon la méthode Scrum en quatre sprints.

## Avancement

| Sprint | Contenu | Version |
|---|---|---|
| Sprint 0 | Authentification SSO (Auth0 : Google, GitHub), sessions, profil | `v0.1.0` |
| Sprint 1 | Datacenters (carte) et armoires (vue 3D) | `v0.2.0` |
| Sprint 2 | Unités et équipements (serveurs, baies, disques, réseau) | `v0.3.0` |
| Sprint 3 | Journal d'audit | `v0.4.0` |
| Tests et démonstration | Corrections, états de chargement/erreur, documentation | `v1.0.0` |

Voir [CHANGELOG.md](CHANGELOG.md).

## Fonctionnalités

- **Authentification** : SSO Auth0 (Google, GitHub), jetons JWT vérifiés par le backend, rôle `ADMIN` exigé,
  sessions applicatives listées et révocables depuis la page Profil.
- **Centres de données** : liste avec recherche, carte de localisation (OpenStreetMap), fiche détaillée,
  création / modification / suppression (refusée tant que le site contient des armoires).
- **Armoires** : liste filtrable (centre de données, état) avec taux d'occupation, formulaires, et
  **vue 3D interactive** des 42 unités (Three.js) : rotation, zoom, clic ;
  bleu = occupée, gris = libre, jaune = aperçu, orange = sélection.
- **Unités** : création avec aperçu 3D en temps réel de la position choisie, modification, suppression
  (l'équipement installé est détaché), panneau de détail avec l'équipement installé.
- **Serveurs** : tableau triable et filtrable, indicateurs, affectation à une unité libre
  (datacenter → armoire → unité), détail de l'affectation et détachement.
- **Baies de stockage et disques** : niveau RAID, taux d'occupation, association / dissociation des disques
  avec contrôle de capacité, état de santé des disques.
- **Équipements réseau** : cartes (switch, routeur, modem, point d'accès) et panneau de filtres avancés.
- **Journal d'audit** : chaque création, modification ou suppression est enregistrée avec l'administrateur,
  la date, le module, l'élément concerné et la requête ; tableau paginé côté serveur, filtres par utilisateur,
  type d'action, module, période et recherche plein texte.

### Règles d'intégrité

Vérifiées dans les formulaires (Zod) puis par le backend (services + contraintes PostgreSQL) :

- position unique (1 à 42) dans une armoire ;
- un équipement au plus par unité (contrainte `UNIQUE` sur `equipments.unit_id`) ;
- capacité des baies respectée, sous verrou pessimiste (`SELECT … FOR UPDATE`) pour les accès concurrents ;
- références uniques (insensibles à la casse) ;
- suppression d'un datacenter refusée tant qu'il contient des armoires.

## Architecture

```mermaid
flowchart LR
    U[Navigateur] -->|HTTPS| F[Next.js 14<br/>SSR + proxy BFF]
    F -->|OIDC| A[Auth0<br/>Google · GitHub]
    F -->|REST + JWT Bearer| B[Spring Boot<br/>OAuth2 Resource Server]
    B -->|JPA / Hibernate| D[(PostgreSQL)]
    B -.->|JWKS| A
```

- **Frontend (Next.js 14, App Router)** : les pages sont des Server Components qui lisent l'API côté serveur
  (SSR) ; les composants interactifs écrivent via le proxy `/api/proxy/*`. Le jeton d'accès reste dans la
  session chiffrée du serveur Next.js et n'est jamais exposé au navigateur (pattern BFF).
- **Backend (Spring Boot 3, Java 21)** : couches Controller → Service → Repository, DTO immuables (records),
  validation Bean Validation, erreurs au format RFC 7807 (`application/problem+json`) avec erreurs par champ
  affichées directement dans les formulaires.
- **Sécurité** : chaque JWT est vérifié (signature RS256 via JWKS, émetteur, audience) ; l'administrateur est
  provisionné à partir des claims ; une session applicative est ouverte au retour d'Auth0 et vérifiée à chaque
  requête (en-tête `X-Session-Id`), ce qui rend la révocation immédiate.
- **Audit** : les services appellent `AuditService.record(...)` dans leur transaction (`Propagation.MANDATORY`) :
  si l'opération échoue, l'entrée de journal est annulée avec elle.
- **Base de données** : schéma versionné par Flyway (`db/migration`), données de démonstration séparées
  (`db/demo`) chargées uniquement avec le profil `dev`.

Voir aussi [docs/specification.md](docs/specification.md) et [docs/conception.md](docs/conception.md).

## Stack

| Couche | Technologies |
|---|---|
| Frontend | Next.js 14 (App Router), TypeScript, Tailwind CSS, shadcn/ui, React Hook Form + Zod, Lucide |
| Visualisation | Three.js (React Three Fiber, drei), Leaflet / OpenStreetMap |
| Backend | Java 21, Spring Boot 3, Spring Security (OAuth2 Resource Server), Spring Data JPA / Hibernate |
| Données | PostgreSQL, Flyway |
| Identité | Auth0 (SSO, OAuth 2.0, OpenID Connect, JWT) |
| Outils | Swagger (OpenAPI), JUnit 5, Mockito, Git / GitHub |

## Démarrage rapide (mode développement, sans Auth0)

Prérequis : **Java 21**, **Maven 3.9+**, **Node.js 20+**, **PostgreSQL 15+**.

```bash
# 1. Base de données (une seule fois)
psql -U postgres -c "CREATE USER dungeon WITH PASSWORD 'dungeon';"
psql -U postgres -c "CREATE DATABASE dungeon_inventaire OWNER dungeon;"

# 2. Backend — terminal 1 (profil dev : schéma + données de démonstration)
cd backend
mvn spring-boot:run -Dspring-boot.run.profiles=dev

# 3. Frontend — terminal 2
cd frontend
cp .env.example .env.local
sed -i 's/^AUTH_MODE=auth0/AUTH_MODE=dev/' .env.local   # macOS : sed -i '' …
npm install
npm run dev
```

Ouvrir <http://localhost:3000> et choisir un compte de démonstration. L'API est documentée sur
<http://localhost:8080/swagger-ui.html>.

En mode `dev`, le frontend signe lui-même des JWT HS256 que le backend accepte avec le profil Spring `dev`
(secret partagé `DEV_JWT_SECRET` / `app.security.dev-jwt-secret`, identique par défaut).
**Ne jamais utiliser ce mode en production.**

### Vérifications

```bash
cd backend && mvn verify                         # compilation + tests unitaires
cd frontend && npm run typecheck && npm run lint && npm run build
```

## Configuration Auth0 (production)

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

| Service | Variable | Description |
|---|---|---|
| Backend | `AUTH0_ISSUER_URI` | `https://<tenant>.eu.auth0.com/` |
| Backend | `AUTH0_AUDIENCE` | Identifiant de l'API |
| Backend | `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` | Connexion PostgreSQL |
| Backend | `APP_REQUIRE_ADMIN_ROLE` | `true` par défaut |
| Frontend | `AUTH_MODE` | `auth0` (production) ou `dev` |
| Frontend | `AUTH0_*` | Voir [`frontend/.env.example`](frontend/.env.example) |
| Frontend | `BACKEND_URL` | URL interne du backend |

## API REST

Toutes les routes exigent un JWT (`Authorization: Bearer …`) portant le rôle `ADMIN`.

| Ressource | Endpoints |
|---|---|
| Profil et sessions | `GET /api/users/me` · `GET, POST /api/auth/sessions` · `DELETE /api/auth/sessions/{id}` |
| Centres de données | `GET, POST /api/datacenters` · `GET, PUT, DELETE /api/datacenters/{id}` |
| Armoires | `GET, POST /api/racks` · `GET /api/racks/stats` · `GET, PUT, DELETE /api/racks/{id}` |
| Unités | `GET, POST /api/racks/{id}/units` (`?available=true`) · `PUT, DELETE /api/units/{id}` |
| Serveurs | `GET, POST /api/servers` · `GET, PUT, DELETE /api/servers/{id}` |
| Baies de stockage | `GET, POST /api/storage-bays` · `GET, PUT, DELETE /api/storage-bays/{id}` |
| Équipements réseau | `GET, POST /api/network-equipments` (`?type=&state=&datacenterId=`) · `PUT, DELETE /api/network-equipments/{id}` |
| Affectation | `PUT, DELETE /api/equipments/{id}/unit` |
| Disques | `GET, POST /api/disks` · `PUT, DELETE /api/disks/{id}` · `PUT, DELETE /api/disks/{id}/bay` |
| Audit | `GET /api/audit-logs` (`?actor=&action=&module=&from=&to=&q=&page=&size=`) · `/summary` · `/facets` |

## Organisation du dépôt

```
backend/
  src/main/java/tn/dungeon/inventaire/
    config/       sécurité (JWT, CORS), OpenAPI
    security/     administrateur courant, validation des sessions
    common/       entités de base, exceptions RFC 7807, pagination
    admin/        profil et sessions
    datacenter/   rack/   unit/   equipment/{server,storagebay,network}/   disk/
    audit/        journal d'audit
  src/main/resources/db/{migration,demo}   Flyway
frontend/
  src/app/        routes (App Router), proxy BFF, authentification
  src/features/   écrans par domaine (datacenters, racks, rack-3d, servers, …)
  src/components/ composants réutilisables (shadcn/ui, formulaires, mise en page)
  src/lib/        client API, schémas Zod, types, libellés
docs/             spécification et conception
```

| Branche | Rôle |
|---|---|
| `main` | Versions stables, livrées à la fin de chaque sprint (tags `v0.x`, `v1.0.0`) |
| `develop` | Branche d'intégration |
| `feature/*`, `fix/*`, `test/*`, `docs/*` | Une branche par fonctionnalité, fusionnée une fois testée |

Les messages de commit suivent [Conventional Commits](https://www.conventionalcommits.org/).

## Perspectives

Prévues dans la conception mais non réalisées pendant le stage : tableau de bord et statistiques globales,
activation du MFA par l'administrateur, archivage des logs anciens, ouverture à d'autres profils
(techniciens, responsables) avec une gestion fine des rôles.
