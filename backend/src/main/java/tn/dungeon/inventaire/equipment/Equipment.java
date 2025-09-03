package tn.dungeon.inventaire.equipment;

import jakarta.persistence.Column;
import jakarta.persistence.DiscriminatorColumn;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Inheritance;
import jakarta.persistence.InheritanceType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;
import tn.dungeon.inventaire.common.domain.AuditableEntity;
import tn.dungeon.inventaire.common.domain.OperationalState;
import tn.dungeon.inventaire.unit.RackUnit;

import java.time.Instant;
import java.time.LocalDate;

/**
 * Équipement installable dans une unité d'armoire (classe « Equipement »).
 * Spécialisé en serveur, baie de stockage ou équipement réseau (héritage JOINED).
 * La contrainte d'unicité sur {@code unit_id} garantit qu'une unité n'accueille
 * qu'un seul équipement, même en cas d'accès concurrents.
 */
@Entity
@Table(name = "equipments")
@Inheritance(strategy = InheritanceType.JOINED)
@DiscriminatorColumn(name = "dtype")
@Getter
@Setter
public abstract class Equipment extends AuditableEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Référence d'inventaire unique (nom d'hôte pour un serveur). */
    @Column(nullable = false, unique = true, length = 60)
    private String reference;

    @Column(nullable = false, length = 60)
    private String brand;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private OperationalState state;

    @Column(name = "purchase_date")
    private LocalDate purchaseDate;

    @Column(name = "warranty_end_date")
    private LocalDate warrantyEndDate;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "unit_id", unique = true)
    private RackUnit unit;

    @Column(name = "assigned_at")
    private Instant assignedAt;

    public abstract EquipmentKind getKind();

    public boolean isAttached() {
        return unit != null;
    }

    public void assignTo(RackUnit target) {
        this.unit = target;
        this.assignedAt = Instant.now();
    }

    public void detach() {
        this.unit = null;
        this.assignedAt = null;
    }
}
