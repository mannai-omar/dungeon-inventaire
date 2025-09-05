package tn.dungeon.inventaire.equipment.server;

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
import tn.dungeon.inventaire.equipment.server.dto.ServerDtos.ServerRequest;
import tn.dungeon.inventaire.equipment.server.dto.ServerDtos.ServerResponse;

import java.util.List;

@Tag(name = "Serveurs")
@RestController
@RequestMapping("/api/servers")
@RequiredArgsConstructor
public class ServerController {

    private final ServerService service;

    @Operation(summary = "Lister les serveurs avec leur emplacement")
    @GetMapping
    public List<ServerResponse> list() {
        return service.list();
    }

    @Operation(summary = "Détails d'un serveur")
    @GetMapping("/{id}")
    public ServerResponse get(@PathVariable Long id) {
        return service.get(id);
    }

    @Operation(summary = "Créer un serveur")
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ServerResponse create(@Valid @RequestBody ServerRequest request) {
        return service.create(request);
    }

    @Operation(summary = "Modifier un serveur")
    @PutMapping("/{id}")
    public ServerResponse update(@PathVariable Long id, @Valid @RequestBody ServerRequest request) {
        return service.update(id, request);
    }

    @Operation(summary = "Supprimer un serveur")
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}
