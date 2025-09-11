package tn.dungeon.inventaire.equipment.dto;

import tn.dungeon.inventaire.common.domain.OperationalState;
import tn.dungeon.inventaire.equipment.Equipment;
import tn.dungeon.inventaire.equipment.EquipmentKind;
import tn.dungeon.inventaire.equipment.network.NetworkEquipment;
import tn.dungeon.inventaire.equipment.network.NetworkType;
import tn.dungeon.inventaire.equipment.server.Server;
import tn.dungeon.inventaire.equipment.storagebay.StorageBay;

/** Résumé d'un équipement installé dans une unité (panneau de détail de la vue 3D). */
public record EquipmentSummary(Long id, EquipmentKind kind, NetworkType networkType, String reference,
                               OperationalState state, String brand, String specs) {

    public static EquipmentSummary from(Equipment e) {
        return switch (e) {
            case Server s -> new EquipmentSummary(s.getId(), s.getKind(), null, s.getReference(), s.getState(), s.getBrand(),
                    "%s · %s · %d cœurs · %d Go".formatted(s.getIpAddress(), s.getOperatingSystem(), s.getCpuCores(), s.getRamGb()));
            case StorageBay b -> new EquipmentSummary(b.getId(), b.getKind(), null, b.getReference(), b.getState(), b.getBrand(),
                    "%s · %s · %d emplacements".formatted(b.getBayType(), b.getRaidLevel().label(), b.getMaxDisks()));
            case NetworkEquipment n -> new EquipmentSummary(n.getId(), n.getKind(), n.getNetworkType(), n.getReference(),
                    n.getState(), n.getBrand(), null);
            default -> throw new IllegalStateException("Type d'équipement inconnu : " + e.getClass());
        };
    }
}
