package tn.dungeon.inventaire.equipment.network;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import tn.dungeon.inventaire.common.domain.OperationalState;
import tn.dungeon.inventaire.equipment.network.dto.NetworkEquipmentDtos.NetworkEquipmentRequest;
import tn.dungeon.inventaire.equipment.network.dto.NetworkEquipmentDtos.NetworkEquipmentResponse;

import java.util.List;

@Tag(name = "Équipements réseau")
@RestController
@RequestMapping("/api/network-equipments")
@RequiredArgsConstructor
public class NetworkEquipmentController {

    private final NetworkEquipmentService service;

    @Operation(summary = "Lister les équipements réseau (filtres : type, état, centre de données)")
    @GetMapping
    public List<NetworkEquipmentResponse> list(@RequestParam(required = false) NetworkType type,
                                               @RequestParam(required = false) OperationalState state,
                                               @RequestParam(required = false) Long datacenterId) {
        return service.list(type, state, datacenterId);
    }

    @Operation(summary = "Créer un équipement réseau (emplacement optionnel)")
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public NetworkEquipmentResponse create(@Valid @RequestBody NetworkEquipmentRequest request) {
        return service.create(request);
    }

    @Operation(summary = "Modifier un équipement réseau")
    @PutMapping("/{id}")
    public NetworkEquipmentResponse update(@PathVariable Long id, @Valid @RequestBody NetworkEquipmentRequest request) {
        return service.update(id, request);
    }

    @Operation(summary = "Supprimer un équipement réseau")
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}
