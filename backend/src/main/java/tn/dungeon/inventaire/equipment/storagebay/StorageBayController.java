package tn.dungeon.inventaire.equipment.storagebay;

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
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import tn.dungeon.inventaire.equipment.storagebay.dto.StorageBayDtos.StorageBayRequest;
import tn.dungeon.inventaire.equipment.storagebay.dto.StorageBayDtos.StorageBayResponse;

import java.util.List;

@Tag(name = "Baies de stockage")
@RestController
@RequestMapping("/api/storage-bays")
@RequiredArgsConstructor
public class StorageBayController {

    private final StorageBayService service;

    @Operation(summary = "Lister les baies avec leur occupation")
    @GetMapping
    public List<StorageBayResponse> list() {
        return service.list();
    }

    @Operation(summary = "Détails d'une baie")
    @GetMapping("/{id}")
    public StorageBayResponse get(@PathVariable Long id) {
        return service.get(id);
    }

    @Operation(summary = "Créer une baie de stockage")
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public StorageBayResponse create(@Valid @RequestBody StorageBayRequest request) {
        return service.create(request);
    }

    @Operation(summary = "Modifier une baie de stockage")
    @PutMapping("/{id}")
    public StorageBayResponse update(@PathVariable Long id, @Valid @RequestBody StorageBayRequest request) {
        return service.update(id, request);
    }

    @Operation(summary = "Supprimer une baie (ses disques sont dissociés)")
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}
