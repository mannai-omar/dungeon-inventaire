package tn.dungeon.inventaire.rack;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import tn.dungeon.inventaire.common.domain.AuditableEntity;
import tn.dungeon.inventaire.common.domain.OperationalState;
import tn.dungeon.inventaire.datacenter.Datacenter;

/** Armoire normalisée 19" de 42 unités, installée dans un centre de données. */
@Entity
@Table(name = "racks")
@Getter
@Setter
@NoArgsConstructor
public class Rack extends AuditableEntity {

    public static final int STANDARD_CAPACITY = 42;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 50)
    private String reference;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "datacenter_id")
    private Datacenter datacenter;

    @Column(name = "capacity_units", nullable = false)
    private int capacityUnits = STANDARD_CAPACITY;

    /** Température maximale admissible (°C). */
    @Column(name = "max_temperature", nullable = false)
    private double maxTemperature;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private OperationalState state;
}
