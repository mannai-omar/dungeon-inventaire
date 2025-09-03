package tn.dungeon.inventaire.equipment.server.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import tn.dungeon.inventaire.common.domain.OperationalState;
import tn.dungeon.inventaire.equipment.dto.EquipmentLocation;
import tn.dungeon.inventaire.equipment.server.Server;

import java.time.Instant;
import java.time.LocalDate;

public final class ServerDtos {

    private ServerDtos() {
    }

    private static final String IPV4 = "^((25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)\\.){3}(25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)$";

    public record ServerRequest(
            @NotBlank(message = "Le nom est obligatoire.") @Size(max = 60) String name,
            @NotBlank(message = "L'adresse IP est obligatoire.") @Pattern(regexp = IPV4, message = "Adresse IP invalide.") String ipAddress,
            @NotBlank(message = "Le système est obligatoire.") @Size(max = 80) String operatingSystem,
            @NotNull(message = "Le nombre de cœurs est obligatoire.") @Min(1) @Max(1024) Integer cpuCores,
            @NotNull(message = "La RAM est obligatoire.") @Min(1) @Max(65536) Integer ramGb,
            @NotNull(message = "L'état est obligatoire.") OperationalState state,
            @NotBlank(message = "La marque est obligatoire.") @Size(max = 60) String brand,
            @NotBlank(message = "Le modèle est obligatoire.") @Size(max = 80) String model,
            LocalDate purchaseDate,
            LocalDate warrantyEndDate) {
    }

    public record ServerResponse(Long id, String name, String ipAddress, String operatingSystem, int cpuCores,
                                 int ramGb, OperationalState state, String brand, String model,
                                 LocalDate purchaseDate, LocalDate warrantyEndDate,
                                 boolean attached, Instant assignedAt, EquipmentLocation location) {
        public static ServerResponse from(Server s) {
            return new ServerResponse(s.getId(), s.getReference(), s.getIpAddress(), s.getOperatingSystem(),
                    s.getCpuCores(), s.getRamGb(), s.getState(), s.getBrand(), s.getModel(), s.getPurchaseDate(),
                    s.getWarrantyEndDate(), s.isAttached(), s.getAssignedAt(), EquipmentLocation.of(s.getUnit()));
        }
    }
}
