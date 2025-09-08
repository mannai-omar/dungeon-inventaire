package tn.dungeon.inventaire.disk;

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
import tn.dungeon.inventaire.disk.dto.DiskDtos.DiskBayRequest;
import tn.dungeon.inventaire.disk.dto.DiskDtos.DiskRequest;
import tn.dungeon.inventaire.disk.dto.DiskDtos.DiskResponse;

import java.util.List;

@Tag(name = "Disques")
@RestController
@RequestMapping("/api/disks")
@RequiredArgsConstructor
public class DiskController {

    private final DiskService service;

    @Operation(summary = "Lister les disques avec leur baie")
    @GetMapping
    public List<DiskResponse> list() {
        return service.list();
    }

    @Operation(summary = "Créer un disque (association à une baie optionnelle)")
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public DiskResponse create(@Valid @RequestBody DiskRequest request) {
        return service.create(request);
    }

    @Operation(summary = "Modifier un disque")
    @PutMapping("/{id}")
    public DiskResponse update(@PathVariable Long id, @Valid @RequestBody DiskRequest request) {
        return service.update(id, request);
    }

    @Operation(summary = "Associer le disque à une baie (contrôle de capacité)")
    @PutMapping("/{id}/bay")
    public DiskResponse attach(@PathVariable Long id, @Valid @RequestBody DiskBayRequest request) {
        return service.attach(id, request.storageBayId());
    }

    @Operation(summary = "Dissocier le disque de sa baie")
    @DeleteMapping("/{id}/bay")
    public DiskResponse detach(@PathVariable Long id) {
        return service.detach(id);
    }

    @Operation(summary = "Supprimer un disque")
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}
