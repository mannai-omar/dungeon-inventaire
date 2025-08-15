# Spécification des besoins

## Contexte

Dungeon exploite du matériel réparti dans plusieurs centres de données (serveurs, baies de stockage,
disques, équipements réseau installés dans des armoires). L'outil existant n'est pas entièrement
centralisé, peu ergonomique, et ses mises à jour ne laissent aucune trace.

**Problématique :** comment centraliser et sécuriser la gestion de l'inventaire matériel de Dungeon
pour la rendre plus fluide, plus fiable et traçable ?

## Acteurs

| Acteur | Type | Rôle |
|---|---|---|
| Administrateur de l'inventaire | Principal | Consulte et gère les infrastructures et les équipements |
| Auth0 | Secondaire | Fournisseur d'identité : authentifie l'administrateur, émet les JWT, gère les sessions |

## Besoins fonctionnels

- **Authentification et sécurité** : connexion SSO via Auth0 (Google, GitHub), contrôle des droits, sessions sécurisées.
- **Gestion de l'inventaire** : CRUD des datacenters, armoires, unités, équipements et disques, avec fiche détaillée.
- **Traçabilité** : enregistrement de toutes les actions effectuées.
- **Tableau de bord et statistiques** : suivi des équipements, capacités et états.

## Besoins non fonctionnels

- **Sécurité** : accès réservé aux administrateurs.
- **Intégrité** : données cohérentes, sans doublons ni conflits d'affectation.
- **Performance et évolutivité** : supporter davantage d'utilisateurs et d'équipements.
- **Ergonomie** : interface claire, rapide à prendre en main.

## Cas d'utilisation

- « Gérer l'inventaire » se décline en : gérer les datacenters, les armoires, les unités, les équipements, les disques.
- « Consulter le journal d'audit » inclut : filtrer les logs, afficher le détail d'un log.
- Les deux cas incluent « S'authentifier (SSO) ».
- Extensions : ajout, modification, visualisation 3D, affectation, association à une baie, gestion du MFA.

## Découpage en sprints (Scrum, sprints de 2 semaines)

| Sprint | Contenu |
|---|---|
| Sprint 0 | Authentification unique avec Auth0 et accès des administrateurs |
| Sprint 1 | Gestion des datacenters et des armoires (carte, vue 3D) |
| Sprint 2 | Gestion des unités et des équipements (serveurs, baies, disques, réseau) |
| Sprint 3 | Audit et journalisation des actions |

## Backlog produit (extrait)

| User story | Priorité |
|---|---|
| Se connecter via un SSO | Haute |
| Se connecter avec un compte Google ou GitHub | Moyenne |
| Créer / modifier / supprimer un datacenter | Haute |
| Consulter la liste des datacenters avec recherche | Haute |
| Consulter la localisation d'un datacenter sur une carte | Haute |
| Créer / modifier / supprimer une armoire | Haute |
| Consulter la liste des armoires (filtres, occupation) | Haute |
| Voir une armoire en 3D interactive (rotation, zoom, clic) | Haute |
| Créer une unité avec aperçu 3D en temps réel | Haute |
| Associer / dissocier un équipement d'une unité | Haute |
| Associer / dissocier un disque d'une baie | Haute |
| Rechercher, filtrer et trier les équipements | Moyenne |
| Enregistrer automatiquement chaque action | Haute |
| Consulter les logs (tableau paginé) | Haute |
| Filtrer les logs par action, utilisateur ou date | Moyenne |
