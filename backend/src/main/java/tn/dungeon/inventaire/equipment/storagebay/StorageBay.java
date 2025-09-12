package tn.dungeon.inventaire.equipment.storagebay;

import jakarta.persistence.Column;
import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.PrimaryKeyJoinColumn;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import tn.dungeon.inventaire.equipment.Equipment;
import tn.dungeon.inventaire.equipment.EquipmentKind;

/** Baie de stockage regroupant des disques organisés en RAID. */
@Entity
@Table(name = "storage_bays")
@DiscriminatorValue("STORAGE_BAY")
@PrimaryKeyJoinColumn(name = "equipment_id")
@Getter
@Setter
@NoArgsConstructor
public class StorageBay extends Equipment {

    @Enumerated(EnumType.STRING)
    @Column(name = "bay_type", nullable = false, length = 8)
    private BayType bayType;

    /** Nombre maximal de disques (nbMax_disque). */
    @Column(name = "max_disks", nullable = false)
    private int maxDisks;

    @Column(nullable = false, length = 60)
    private String technology;

    @Column(nullable = false, length = 120)
    private String interfaces;

    @Enumerated(EnumType.STRING)
    @Column(name = "raid_level", nullable = false, length = 10)
    private RaidLevel raidLevel;

    @Override
    public EquipmentKind getKind() {
        return EquipmentKind.STORAGE_BAY;
    }
}
