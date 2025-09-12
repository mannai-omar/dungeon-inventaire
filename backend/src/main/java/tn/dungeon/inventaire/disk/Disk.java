package tn.dungeon.inventaire.disk;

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
import tn.dungeon.inventaire.equipment.storagebay.StorageBay;

/** Disque (HDD, SSD ou hybride), éventuellement associé à une baie de stockage. */
@Entity
@Table(name = "disks")
@Getter
@Setter
@NoArgsConstructor
public class Disk extends AuditableEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 60)
    private String reference;

    @Enumerated(EnumType.STRING)
    @Column(name = "disk_type", nullable = false, length = 10)
    private DiskType diskType;

    /** Capacité en Go. */
    @Column(name = "capacity_gb", nullable = false)
    private int capacityGb;

    /** Débit en Mo/s. */
    @Column(name = "speed_mbps", nullable = false)
    private int speedMbps;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private OperationalState state;

    /** Santé SMART, de 0 à 100 %. */
    @Column(nullable = false)
    private int health;

    /** Taux d'utilisation de l'espace, de 0 à 100 %. */
    @Column(nullable = false)
    private int utilization;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "storage_bay_id")
    private StorageBay storageBay;
}
