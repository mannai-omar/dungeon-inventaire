package tn.dungeon.inventaire.unit;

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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import tn.dungeon.inventaire.unit.dto.UnitDtos.UnitRequest;
import tn.dungeon.inventaire.unit.dto.UnitDtos.UnitResponse;

import java.util.List;

@Tag(name = "Unités")
@RestController
@RequiredArgsConstructor
public class UnitController {

    private final UnitService service;

    @Operation(summary = "Unités d'une armoire (available=true : unités sans équipement)")
    @GetMapping("/api/racks/{rackId}/units")
    public List<UnitResponse> list(@PathVariable Long rackId,
                                   @RequestParam(defaultValue = "false") boolean available) {
        return service.listByRack(rackId, available);
    }

    @Operation(summary = "Créer une unité dans une armoire")
    @PostMapping("/api/racks/{rackId}/units")
    @ResponseStatus(HttpStatus.CREATED)
    public UnitResponse create(@PathVariable Long rackId, @Valid @RequestBody UnitRequest request) {
        return service.create(rackId, request);
    }

    @Operation(summary = "Modifier une unité (position, description, date)")
    @PutMapping("/api/units/{id}")
    public UnitResponse update(@PathVariable Long id, @Valid @RequestBody UnitRequest request) {
        return service.update(id, request);
    }

    @Operation(summary = "Supprimer une unité (l'équipement est détaché)")
    @DeleteMapping("/api/units/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}
