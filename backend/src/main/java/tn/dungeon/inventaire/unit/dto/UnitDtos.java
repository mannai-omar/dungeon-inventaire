package tn.dungeon.inventaire.unit.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import tn.dungeon.inventaire.equipment.dto.EquipmentSummary;
import tn.dungeon.inventaire.unit.RackUnit;

import java.time.LocalDate;

public final class UnitDtos {

    private UnitDtos() {
    }

    public record UnitRequest(
            @NotNull(message = "La position est obligatoire.") @Min(value = 1, message = "Position entre 1 et 42.")
            @Max(value = 42, message = "Position entre 1 et 42.") Integer position,
            @NotBlank(message = "La description est obligatoire.") @Size(max = 255) String description,
            @NotNull(message = "La date d'installation est obligatoire.") LocalDate installedOn) {
    }

    public record UnitResponse(Long id, Long rackId, int position, String reference, String description,
                               LocalDate installedOn, EquipmentSummary equipment) {
        public static UnitResponse from(RackUnit u, EquipmentSummary equipment) {
            return new UnitResponse(u.getId(), u.getRack().getId(), u.getPosition(), u.getReference(),
                    u.getDescription(), u.getInstalledOn(), equipment);
        }
    }
}
