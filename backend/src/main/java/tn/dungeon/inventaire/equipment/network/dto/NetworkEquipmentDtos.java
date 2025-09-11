package tn.dungeon.inventaire.equipment.network.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import tn.dungeon.inventaire.common.domain.OperationalState;
import tn.dungeon.inventaire.equipment.dto.EquipmentLocation;
import tn.dungeon.inventaire.equipment.network.NetworkEquipment;
import tn.dungeon.inventaire.equipment.network.NetworkType;

import java.time.LocalDate;

public final class NetworkEquipmentDtos {

    private NetworkEquipmentDtos() {
    }

    /** {@code unitId} optionnel : l'emplacement peut être choisi directement dans le formulaire. */
    public record NetworkEquipmentRequest(
            @NotBlank(message = "La référence est obligatoire.") @Size(max = 60) String reference,
            @NotBlank(message = "La marque est obligatoire.") @Size(max = 60) String brand,
            LocalDate purchaseDate,
            LocalDate warrantyEndDate,
            @NotNull(message = "Le type est obligatoire.") NetworkType networkType,
            @NotNull(message = "L'état est obligatoire.") OperationalState state,
            Long unitId) {
    }

    public record NetworkEquipmentResponse(Long id, String reference, String brand, LocalDate purchaseDate,
                                           LocalDate warrantyEndDate, NetworkType networkType,
                                           OperationalState state, boolean attached, EquipmentLocation location) {
        public static NetworkEquipmentResponse from(NetworkEquipment n) {
            return new NetworkEquipmentResponse(n.getId(), n.getReference(), n.getBrand(), n.getPurchaseDate(),
                    n.getWarrantyEndDate(), n.getNetworkType(), n.getState(), n.isAttached(), EquipmentLocation.of(n.getUnit()));
        }
    }
}
