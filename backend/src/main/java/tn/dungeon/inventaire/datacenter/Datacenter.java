package tn.dungeon.inventaire.datacenter;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import tn.dungeon.inventaire.common.domain.AuditableEntity;

import java.time.LocalDate;

/** Centre de données hébergeant des armoires. */
@Entity
@Table(name = "datacenters")
@Getter
@Setter
@NoArgsConstructor
public class Datacenter extends AuditableEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 100)
    private String name;

    @Column(nullable = false)
    private String address;

    @Column(name = "technical_contact")
    private String technicalContact;

    /** Capacité d'hébergement exprimée en nombre de serveurs. */
    @Column(name = "server_capacity", nullable = false)
    private int serverCapacity;

    @Column(length = 2000)
    private String description;

    @Column(name = "opened_on")
    private LocalDate openedOn;

    @Column(nullable = false)
    private double latitude;

    @Column(nullable = false)
    private double longitude;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 16)
    private DatacenterStatus status = DatacenterStatus.ACTIF;
}
