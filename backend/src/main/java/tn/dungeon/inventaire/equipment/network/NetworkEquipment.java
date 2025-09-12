package tn.dungeon.inventaire.equipment.network;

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

/** Équipement réseau : switch, routeur, modem ou point d'accès WiFi. */
@Entity
@Table(name = "network_equipments")
@DiscriminatorValue("NETWORK")
@PrimaryKeyJoinColumn(name = "equipment_id")
@Getter
@Setter
@NoArgsConstructor
public class NetworkEquipment extends Equipment {

    @Enumerated(EnumType.STRING)
    @Column(name = "network_type", nullable = false, length = 20)
    private NetworkType networkType;

    @Override
    public EquipmentKind getKind() {
        return EquipmentKind.NETWORK;
    }
}
