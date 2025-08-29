package tn.dungeon.inventaire.unit;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tn.dungeon.inventaire.rack.RackService;
import tn.dungeon.inventaire.unit.dto.UnitDtos.UnitResponse;

import java.util.List;

/** Consultation des unités d'une armoire (vue 3D). */
@Service
@RequiredArgsConstructor
public class UnitService {

    private final RackUnitRepository repository;
    private final RackService rackService;

    /** Unités d'une armoire, de la position la plus haute à la plus basse. */
    @Transactional(readOnly = true)
    public List<UnitResponse> listByRack(Long rackId) {
        rackService.find(rackId);
        return repository.findByRackIdOrderByPositionDesc(rackId).stream().map(UnitResponse::from).toList();
    }
}
