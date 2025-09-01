package tn.dungeon.inventaire.unit;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tn.dungeon.inventaire.common.exception.BusinessRuleException;
import tn.dungeon.inventaire.common.exception.NotFoundException;
import tn.dungeon.inventaire.rack.Rack;
import tn.dungeon.inventaire.rack.RackService;
import tn.dungeon.inventaire.unit.dto.UnitDtos.UnitRequest;
import tn.dungeon.inventaire.unit.dto.UnitDtos.UnitResponse;

import java.util.List;

/** Gestion des unités d'une armoire. */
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

    @Transactional
    public UnitResponse create(Long rackId, UnitRequest req) {
        Rack rack = rackService.find(rackId);
        checkPosition(rack, req.position());
        if (repository.existsByRackIdAndPosition(rackId, req.position())) {
            throw new BusinessRuleException("position", "La position %d est déjà occupée.".formatted(req.position()));
        }
        RackUnit u = new RackUnit();
        u.setRack(rack);
        u.setPosition(req.position());
        u.setDescription(req.description().trim());
        u.setInstalledOn(req.installedOn());
        repository.save(u);
        return UnitResponse.from(u);
    }

    @Transactional
    public UnitResponse update(Long id, UnitRequest req) {
        RackUnit u = find(id);
        checkPosition(u.getRack(), req.position());
        if (repository.existsByRackIdAndPositionAndIdNot(u.getRack().getId(), req.position(), id)) {
            throw new BusinessRuleException("position", "La position %d est déjà occupée.".formatted(req.position()));
        }
        u.setPosition(req.position());
        u.setDescription(req.description().trim());
        u.setInstalledOn(req.installedOn());
        return UnitResponse.from(u);
    }

    @Transactional
    public void delete(Long id) {
        repository.delete(find(id));
    }

    public RackUnit find(Long id) {
        return repository.findWithLocation(id).orElseThrow(() -> new NotFoundException("Unité", id));
    }

    private static void checkPosition(Rack rack, int position) {
        if (position < 1 || position > rack.getCapacityUnits()) {
            throw new BusinessRuleException("position", "La position doit être comprise entre 1 et %d.".formatted(rack.getCapacityUnits()));
        }
    }
}
