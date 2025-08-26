package tn.dungeon.inventaire.rack;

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
import tn.dungeon.inventaire.rack.dto.RackDtos.RackRequest;
import tn.dungeon.inventaire.rack.dto.RackDtos.RackResponse;
import tn.dungeon.inventaire.rack.dto.RackDtos.RackStatsResponse;

import java.util.List;

@Tag(name = "Armoires")
@RestController
@RequestMapping("/api/racks")
@RequiredArgsConstructor
public class RackController {

    private final RackService service;

    @Operation(summary = "Lister les armoires (filtres : centre de données, état, référence)")
    @GetMapping
    public List<RackResponse> list(@RequestParam(required = false) Long datacenterId,
                                   @RequestParam(required = false) OperationalState state,
                                   @RequestParam(required = false) String q) {
        return service.list(datacenterId, state, q);
    }

    @Operation(summary = "Statistiques d'occupation globales")
    @GetMapping("/stats")
    public RackStatsResponse stats() {
        return service.stats();
    }

    @Operation(summary = "Détails d'une armoire")
    @GetMapping("/{id}")
    public RackResponse get(@PathVariable Long id) {
        return service.get(id);
    }

    @Operation(summary = "Créer une armoire")
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RackResponse create(@Valid @RequestBody RackRequest request) {
        return service.create(request);
    }

    @Operation(summary = "Modifier une armoire")
    @PutMapping("/{id}")
    public RackResponse update(@PathVariable Long id, @Valid @RequestBody RackRequest request) {
        return service.update(id, request);
    }

    @Operation(summary = "Supprimer une armoire et ses unités")
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}
