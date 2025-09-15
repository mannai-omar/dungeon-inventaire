package tn.dungeon.inventaire.unit;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tn.dungeon.inventaire.audit.AuditAction;
import tn.dungeon.inventaire.audit.AuditModule;
import tn.dungeon.inventaire.audit.AuditService;
import tn.dungeon.inventaire.common.domain.UnitReference;
import tn.dungeon.inventaire.common.exception.BusinessRuleException;
import tn.dungeon.inventaire.common.exception.NotFoundException;
import tn.dungeon.inventaire.equipment.Equipment;
import tn.dungeon.inventaire.equipment.EquipmentRepository;
import tn.dungeon.inventaire.equipment.dto.EquipmentSummary;
import tn.dungeon.inventaire.rack.Rack;
import tn.dungeon.inventaire.rack.RackService;
import tn.dungeon.inventaire.unit.dto.UnitDtos.UnitRequest;
import tn.dungeon.inventaire.unit.dto.UnitDtos.UnitResponse;

import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

/** Gestion des unités d'une armoire (sprint 2). */
@Service
@RequiredArgsConstructor
public class UnitService {

    private final RackUnitRepository repository;
    private final RackService rackService;
    private final EquipmentRepository equipmentRepository;
    private final AuditService auditService;

    /** Unités d'une armoire, de la position la plus haute à la plus basse, avec leur équipement. */
    @Transactional(readOnly = true)
    public List<UnitResponse> listByRack(Long rackId, boolean availableOnly) {
        rackService.find(rackId);
        List<RackUnit> units = repository.findByRackIdOrderByPositionDesc(rackId);
        Map<Long, Equipment> byUnit = equipmentRepository
                .findByUnitIdIn(units.stream().map(RackUnit::getId).toList()).stream()
                .collect(Collectors.toMap(e -> e.getUnit().getId(), Function.identity()));
        return units.stream()
                .filter(u -> !availableOnly || !byUnit.containsKey(u.getId()))
                .map(u -> UnitResponse.from(u, byUnit.containsKey(u.getId()) ? EquipmentSummary.from(byUnit.get(u.getId())) : null))
                .toList();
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
        auditService.record(AuditAction.CREATE, AuditModule.UNITES, u.getId(), label(u));
        return UnitResponse.from(u, null);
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
        auditService.record(AuditAction.UPDATE, AuditModule.UNITES, u.getId(), label(u));
        return UnitResponse.from(u, equipmentRepository.findByUnitId(id).map(EquipmentSummary::from).orElse(null));
    }

    /** Supprime l'unité ; l'équipement éventuellement installé est détaché. */
    @Transactional
    public void delete(Long id) {
        RackUnit u = find(id);
        equipmentRepository.findByUnitId(id).ifPresent(Equipment::detach);
        String label = label(u);
        repository.delete(u);
        auditService.record(AuditAction.DELETE, AuditModule.UNITES, id, label);
    }

    public RackUnit find(Long id) {
        return repository.findWithLocation(id).orElseThrow(() -> new NotFoundException("Unité", id));
    }

    private static void checkPosition(Rack rack, int position) {
        if (position < 1 || position > rack.getCapacityUnits()) {
            throw new BusinessRuleException("position", "La position doit être comprise entre 1 et %d.".formatted(rack.getCapacityUnits()));
        }
    }

    private static String label(RackUnit u) {
        return UnitReference.of(u.getPosition()) + " · " + u.getRack().getReference();
    }
}
