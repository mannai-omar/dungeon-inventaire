package tn.dungeon.inventaire.equipment.storagebay.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import tn.dungeon.inventaire.common.domain.OperationalState;
import tn.dungeon.inventaire.equipment.dto.EquipmentLocation;
import tn.dungeon.inventaire.equipment.storagebay.BayType;
import tn.dungeon.inventaire.equipment.storagebay.RaidLevel;
import tn.dungeon.inventaire.equipment.storagebay.StorageBay;

import java.time.LocalDate;

public final class StorageBayDtos {

    private StorageBayDtos() {
    }

    public record StorageBayRequest(
            @NotBlank(message = "La référence est obligatoire.") @Size(max = 60) String reference,
            @NotBlank(message = "La marque est obligatoire.") @Size(max = 60) String brand,
            LocalDate purchaseDate,
            LocalDate warrantyEndDate,
            @NotNull(message = "L'état est obligatoire.") OperationalState state,
            @NotNull(message = "La capacité est obligatoire.") @Min(value = 1, message = "Au moins 1 emplacement.") @Max(512) Integer maxDisks,
            @NotNull(message = "Le type est obligatoire.") BayType bayType,
            @NotNull(message = "Le niveau RAID est obligatoire.") RaidLevel raidLevel,
            @NotBlank(message = "La technologie est obligatoire.") @Size(max = 60) String technology,
            @NotBlank(message = "Les interfaces sont obligatoires.") @Size(max = 120) String interfaces) {
    }

    public record StorageBayResponse(Long id, String reference, String brand, LocalDate purchaseDate,
                                     LocalDate warrantyEndDate, OperationalState state, int maxDisks, long usedDisks,
                                     BayType bayType, RaidLevel raidLevel, String technology, String interfaces,
                                     boolean attached, EquipmentLocation location) {
        public static StorageBayResponse from(StorageBay b, long usedDisks) {
            return new StorageBayResponse(b.getId(), b.getReference(), b.getBrand(), b.getPurchaseDate(),
                    b.getWarrantyEndDate(), b.getState(), b.getMaxDisks(), usedDisks, b.getBayType(), b.getRaidLevel(),
                    b.getTechnology(), b.getInterfaces(), b.isAttached(), EquipmentLocation.of(b.getUnit()));
        }
    }
}
