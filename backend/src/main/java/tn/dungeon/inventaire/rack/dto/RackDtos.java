package tn.dungeon.inventaire.rack.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import tn.dungeon.inventaire.common.domain.OperationalState;
import tn.dungeon.inventaire.rack.Rack;

public final class RackDtos {

    private RackDtos() {
    }

    public record RackRequest(
            @NotNull(message = "Le centre de données est obligatoire.") Long datacenterId,
            @NotBlank(message = "La référence est obligatoire.") @Size(max = 50)
            @Pattern(regexp = "^[A-Za-z0-9-]+$", message = "Lettres, chiffres et tirets uniquement.") String reference,
            @NotNull(message = "La température est obligatoire.") @DecimalMin("0") @DecimalMax("60") Double maxTemperature,
            @NotNull(message = "L'état est obligatoire.") OperationalState state) {
    }

    public record RackResponse(Long id, String reference, Long datacenterId, String datacenterName,
                               int capacityUnits, double maxTemperature, OperationalState state,
                               long usedUnits) {
        public static RackResponse from(Rack r, long usedUnits) {
            return new RackResponse(r.getId(), r.getReference(), r.getDatacenter().getId(), r.getDatacenter().getName(),
                    r.getCapacityUnits(), r.getMaxTemperature(), r.getState(), usedUnits);
        }
    }

    /** Statistiques globales de la page Armoires. */
    public record RackStatsResponse(long totalRacks, long usedUnits, long freeUnits, int occupancyRate) {
    }
}
