# Changelog

Format inspiré de [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/) ; versions selon [SemVer](https://semver.org/lang/fr/).

## [1.0.0] — 2025-09-30

Version livrée à la fin du stage.

### Ajouté
- États de chargement, d'erreur et page « introuvable ».
- Documentation complète : architecture, démarrage rapide, configuration Auth0, référence de l'API.

### Corrigé
- Données de démonstration de l'audit : conversion de l'heure en intervalle (PostgreSQL).
- Typage des résolveurs de formulaires (entrée et sortie des schémas Zod) ; version de React Hook Form figée.
- Libellés des champs calculés en lecture seule dans les formulaires.

## [0.4.0] — 2025-09-26 — Sprint 3 : audit et journalisation

### Ajouté
- Journal d'audit : enregistrement de chaque création, modification et suppression avec l'administrateur,
  le module, l'élément concerné et la requête HTTP.
- API paginée et filtrable (`/api/audit-logs`), statistiques du jour et valeurs de filtres.
- Page « Audit & logs » : filtres par utilisateur, action, module et période, recherche, pagination serveur.

## [0.3.0] — 2025-09-12 — Sprint 2 : unités et équipements

### Ajouté
- Gestion des unités avec aperçu 3D en temps réel et unicité des positions.
- Hiérarchie d'équipements (héritage JPA JOINED) : serveurs, baies de stockage, équipements réseau.
- Affectation d'un équipement à une unité libre et détachement.
- Disques : association aux baies avec contrôle de capacité sous verrou pessimiste.
- Équipements réseau en cartes avec panneau de filtres avancés.
- Tests unitaires des règles métier.

## [0.2.0] — 2025-08-29 — Sprint 1 : datacenters et armoires

### Ajouté
- CRUD des centres de données, recherche et carte OpenStreetMap.
- CRUD des armoires, filtres, taux d'occupation et vue 3D interactive (Three.js).

## [0.1.0] — 2025-08-15 — Sprint 0 : authentification

### Ajouté
- Authentification unique Auth0 (Google, GitHub) ; API Spring Boot en serveur de ressources OAuth2.
- Provisionnement des administrateurs à partir des claims du jeton.
- Sessions applicatives révocables ; proxy BFF côté Next.js.
- Mode d'authentification local pour le développement.
