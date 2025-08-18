package tn.dungeon.inventaire.datacenter;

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
import tn.dungeon.inventaire.datacenter.dto.DatacenterDtos.DatacenterRequest;
import tn.dungeon.inventaire.datacenter.dto.DatacenterDtos.DatacenterResponse;

import java.util.List;

@Tag(name = "Centres de données")
@RestController
@RequestMapping("/api/datacenters")
@RequiredArgsConstructor
public class DatacenterController {

    private final DatacenterService service;

    @Operation(summary = "Lister les centres de données (recherche par nom ou adresse)")
    @GetMapping
    public List<DatacenterResponse> list(@RequestParam(required = false) String q) {
        return service.list(q);
    }

    @Operation(summary = "Détails d'un centre de données")
    @GetMapping("/{id}")
    public DatacenterResponse get(@PathVariable Long id) {
        return service.get(id);
    }

    @Operation(summary = "Créer un centre de données")
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public DatacenterResponse create(@Valid @RequestBody DatacenterRequest request) {
        return service.create(request);
    }

    @Operation(summary = "Modifier un centre de données")
    @PutMapping("/{id}")
    public DatacenterResponse update(@PathVariable Long id, @Valid @RequestBody DatacenterRequest request) {
        return service.update(id, request);
    }

    @Operation(summary = "Supprimer un centre de données vide")
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}
