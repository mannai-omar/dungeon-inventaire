package tn.dungeon.inventaire.disk.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import tn.dungeon.inventaire.common.domain.OperationalState;
import tn.dungeon.inventaire.disk.Disk;
import tn.dungeon.inventaire.disk.DiskType;

public final class DiskDtos {

    private DiskDtos() {
    }

    public record DiskRequest(
            @NotBlank(message = "La référence est obligatoire.") @Size(max = 60) String reference,
            @NotNull(message = "Le type est obligatoire.") DiskType diskType,
            @NotNull(message = "La capacité est obligatoire.") @Min(value = 1, message = "Capacité invalide.") Integer capacityGb,
            @NotNull(message = "La vitesse est obligatoire.") @Min(value = 1, message = "Vitesse invalide.") Integer speedMbps,
            @NotNull(message = "L'état est obligatoire.") OperationalState state,
            @Min(0) @Max(100) Integer health,
            @Min(0) @Max(100) Integer utilization,
            Long storageBayId) {
    }

    public record DiskBayRequest(@NotNull(message = "La baie est obligatoire.") Long storageBayId) {
    }

    public record DiskResponse(Long id, String reference, DiskType diskType, int capacityGb, int speedMbps,
                               OperationalState state, int health, int utilization,
                               Long storageBayId, String storageBayReference) {
        public static DiskResponse from(Disk d) {
            var bay = d.getStorageBay();
            return new DiskResponse(d.getId(), d.getReference(), d.getDiskType(), d.getCapacityGb(), d.getSpeedMbps(),
                    d.getState(), d.getHealth(), d.getUtilization(),
                    bay == null ? null : bay.getId(), bay == null ? null : bay.getReference());
        }
    }
}
