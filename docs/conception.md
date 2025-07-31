# Conception

## Architecture

```mermaid
flowchart LR
    U[Administrateur<br/>navigateur] -->|HTTPS| F[Frontend<br/>Next.js 14 · TypeScript]
    F -->|redirection OIDC| A[Auth0<br/>Google · GitHub]
    A -->|code d'autorisation| F
    F -->|REST + JWT Bearer| B[Backend<br/>Spring Boot]
    B -->|JPA / Hibernate| D[(PostgreSQL)]
    B -.->|JWKS| A
```

- **Frontend** : composants autonomes et réutilisables, rendu côté serveur (SSR), visualisation 3D avec Three.js.
- **Backend** : couches Controller → Service → Repository ; sécurité OAuth2 Resource Server ; journalisation.
- **Auth0** : émet le JWT côté frontend ; le backend le valide sur chaque requête (signature, émetteur, audience).

## Diagramme de classes

```mermaid
classDiagram
    class Datacenter {
      Long id
      String name
      String address
      String technicalContact
      int serverCapacity
      LocalDate openedOn
      String description
      double latitude
      double longitude
    }
    class Rack {
      Long id
      String reference
      int capacityUnits = 42
      double maxTemperature
      OperationalState state
    }
    class RackUnit {
      Long id
      int position
      String description
      LocalDate installedOn
      isOccupied() boolean
    }
    class Equipment {
      <<abstract>>
      Long id
      String reference
      String brand
      OperationalState state
      LocalDate purchaseDate
      LocalDate warrantyEndDate
      isAttached() boolean
    }
    class Server {
      String ipAddress
      String operatingSystem
      int cpuCores
      int ramGb
    }
    class StorageBay {
      BayType bayType
      int maxDisks
      String technology
      String interfaces
      RaidLevel raidLevel
    }
    class NetworkEquipment {
      NetworkType networkType
    }
    class Disk {
      Long id
      String reference
      DiskType diskType
      int capacityGb
      int speedMbps
      OperationalState state
      int health
      int utilization
    }
    class Admin {
      Long id
      String authProviderId
      String fullName
      String email
      String provider
      boolean mfaEnabled
      Instant lastLoginAt
    }
    class AdminSession {
      UUID id
      String userAgent
      String ipAddress
      Instant expiresAt
      boolean active
    }
    class AuditLog {
      Long id
      AuditAction action
      Long resourceId
      Instant occurredAt
    }

    Datacenter "1" --> "*" Rack
    Rack "1" --> "*" RackUnit
    RackUnit "1" --> "0..1" Equipment
    Equipment <|-- Server
    Equipment <|-- StorageBay
    Equipment <|-- NetworkEquipment
    StorageBay "1" --> "*" Disk
    Admin "1" --> "*" AdminSession
    Admin "1" --> "*" AuditLog
```

Énumérations : `OperationalState` (EN_SERVICE, EN_PANNE, EN_MAINTENANCE, HORS_SERVICE,
EN_ATTENTE_DE_CONFIGURATION, EN_ATTENTE_DE_TESTS), `NetworkType` (SWITCH, ROUTEUR, MODEM,
POINT_ACCES_WIFI), `DiskType` (HDD, SSD, HYBRIDE), `AuditAction` (CREATE, UPDATE, DELETE, READ).

## Règles d'intégrité

- Une position (1 à 42) est unique dans une armoire.
- Une unité accueille au plus un équipement (contrainte d'unicité sur `equipments.unit_id`).
- Une baie ne peut pas dépasser son nombre maximal de disques (vérifié sous verrou pessimiste).
- Les références (datacenter, armoire, équipement, disque) sont uniques.
- Un datacenter ne peut être supprimé que s'il ne contient plus d'armoire.

Ces règles sont vérifiées deux fois : dans le formulaire (Zod) puis dans le backend (service + contraintes SQL).
