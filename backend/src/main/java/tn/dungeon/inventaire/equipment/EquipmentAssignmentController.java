package tn.dungeon.inventaire.equipment;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import tn.dungeon.inventaire.equipment.dto.EquipmentLocation;

@Tag(name = "Affectations", description = "Association d'un équipement (serveur, baie, réseau) à une unité")
@RestController
@RequestMapping("/api/equipments/{id}/unit")
@RequiredArgsConstructor
public class EquipmentAssignmentController {

    private final EquipmentAssignmentService service;

    public record AssignmentRequest(@NotNull(message = "L'unité est obligatoire.") Long unitId) {
    }

    @Operation(summary = "Affecter l'équipement à une unité libre")
    @PutMapping
    public EquipmentLocation assign(@PathVariable Long id, @Valid @RequestBody AssignmentRequest request) {
        return service.assign(id, request.unitId());
    }

    @Operation(summary = "Détacher l'équipement de son unité")
    @DeleteMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void unassign(@PathVariable Long id) {
        service.unassign(id);
    }
}
