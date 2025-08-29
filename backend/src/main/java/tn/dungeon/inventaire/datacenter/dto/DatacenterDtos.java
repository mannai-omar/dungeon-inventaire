package tn.dungeon.inventaire.datacenter.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import tn.dungeon.inventaire.datacenter.Datacenter;
import tn.dungeon.inventaire.datacenter.DatacenterStatus;

import java.time.Instant;
import java.time.LocalDate;

public final class DatacenterDtos {

    private DatacenterDtos() {
    }

    public record DatacenterRequest(
            @NotBlank(message = "Le nom est obligatoire.") @Size(max = 100) String name,
            @NotBlank(message = "L'adresse est obligatoire.") @Size(max = 255) String address,
            @Email(message = "Adresse e-mail invalide.") @Size(max = 255) String technicalContact,
            @NotNull(message = "La capacité est obligatoire.") @Positive(message = "La capacité doit être positive.") Integer serverCapacity,
            @Size(max = 2000) String description,
            @PastOrPresent(message = "La date ne peut pas être dans le futur.") LocalDate openedOn,
            @NotNull(message = "La latitude est obligatoire.") @DecimalMin("-90") @DecimalMax("90") Double latitude,
            @NotNull(message = "La longitude est obligatoire.") @DecimalMin("-180") @DecimalMax("180") Double longitude,
            DatacenterStatus status) {
    }

    public record DatacenterResponse(Long id, String name, String address, String technicalContact,
                                     int serverCapacity, String description, LocalDate openedOn,
                                     double latitude, double longitude, DatacenterStatus status,
                                     long rackCount, Instant createdAt) {
        public static DatacenterResponse from(Datacenter d, long rackCount) {
            return new DatacenterResponse(d.getId(), d.getName(), d.getAddress(), d.getTechnicalContact(),
                    d.getServerCapacity(), d.getDescription(), d.getOpenedOn(), d.getLatitude(), d.getLongitude(),
                    d.getStatus(), rackCount, d.getCreatedAt());
        }
    }
}
