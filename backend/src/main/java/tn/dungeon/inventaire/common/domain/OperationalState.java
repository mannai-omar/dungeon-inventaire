package tn.dungeon.inventaire.common.domain;

/** État opérationnel d'une armoire, d'un équipement ou d'un disque (énumération « Etat » du diagramme de classes). */
public enum OperationalState {
    EN_SERVICE,
    EN_MAINTENANCE,
    EN_PANNE,
    HORS_SERVICE,
    EN_ATTENTE_DE_CONFIGURATION,
    EN_ATTENTE_DE_TESTS
}
