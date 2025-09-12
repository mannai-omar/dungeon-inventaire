package tn.dungeon.inventaire.equipment.server;

import jakarta.persistence.Column;
import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;
import jakarta.persistence.PrimaryKeyJoinColumn;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import tn.dungeon.inventaire.equipment.Equipment;
import tn.dungeon.inventaire.equipment.EquipmentKind;

/** Serveur physique. Son nom d'hôte est la référence d'inventaire de l'équipement. */
@Entity
@Table(name = "servers")
@DiscriminatorValue("SERVER")
@PrimaryKeyJoinColumn(name = "equipment_id")
@Getter
@Setter
@NoArgsConstructor
public class Server extends Equipment {

    @Column(name = "ip_address", nullable = false, unique = true, length = 45)
    private String ipAddress;

    @Column(name = "operating_system", nullable = false, length = 80)
    private String operatingSystem;

    @Column(name = "cpu_cores", nullable = false)
    private int cpuCores;

    @Column(name = "ram_gb", nullable = false)
    private int ramGb;

    /** Modèle constructeur, ex. « PowerEdge R740 ». */
    @Column(nullable = false, length = 80)
    private String model;

    @Override
    public EquipmentKind getKind() {
        return EquipmentKind.SERVER;
    }
}
