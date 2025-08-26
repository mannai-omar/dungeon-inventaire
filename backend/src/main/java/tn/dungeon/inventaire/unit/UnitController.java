package tn.dungeon.inventaire.unit;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;
import tn.dungeon.inventaire.unit.dto.UnitDtos.UnitResponse;

import java.util.List;

@Tag(name = "Unités")
@RestController
@RequiredArgsConstructor
public class UnitController {

    private final UnitService service;

    @Operation(summary = "Unités d'une armoire")
    @GetMapping("/api/racks/{rackId}/units")
    public List<UnitResponse> list(@PathVariable Long rackId) {
        return service.listByRack(rackId);
    }
}
