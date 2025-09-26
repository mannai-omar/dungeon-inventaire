package tn.dungeon.inventaire.equipment;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tn.dungeon.inventaire.audit.AuditAction;
import tn.dungeon.inventaire.audit.AuditModule;
import tn.dungeon.inventaire.audit.AuditService;
import tn.dungeon.inventaire.common.exception.BusinessRuleException;
import tn.dungeon.inventaire.common.exception.NotFoundException;
import tn.dungeon.inventaire.equipment.dto.EquipmentLocation;
import tn.dungeon.inventaire.unit.RackUnit;
import tn.dungeon.inventaire.unit.UnitService;

/**
 * Association / dissociation d'un équipement à une unité d'armoire.
 * Règles : l'unité doit exister et être libre (pas de doublon d'affectation).
 */
@Service
@RequiredArgsConstructor
public class EquipmentAssignmentService {

    private final EquipmentRepository equipmentRepository;
    private final UnitService unitService;
    private final AuditService auditService;

    @Transactional
    public EquipmentLocation assign(Long equipmentId, Long unitId) {
        Equipment equipment = find(equipmentId);
        RackUnit unit = unitService.find(unitId);
        equipmentRepository.findByUnitId(unitId)
                .filter(other -> !other.getId().equals(equipmentId))
                .ifPresent(other -> {
                    throw new BusinessRuleException("unitId",
                            "L'unité %s est déjà occupée par %s.".formatted(unit.getReference(), other.getReference()));
                });
        equipment.assignTo(unit);
        EquipmentLocation location = EquipmentLocation.of(unit);
        auditService.record(AuditAction.UPDATE, AuditModule.EQUIPEMENTS, equipmentId,
                equipment.getReference() + " → " + location.label());
        return location;
    }

    @Transactional
    public void unassign(Long equipmentId) {
        Equipment equipment = find(equipmentId);
        if (!equipment.isAttached()) {
            throw new BusinessRuleException("L'équipement %s n'est affecté à aucune unité.".formatted(equipment.getReference()));
        }
        String from = EquipmentLocation.of(equipment.getUnit()).label();
        equipment.detach();
        auditService.record(AuditAction.UPDATE, AuditModule.EQUIPEMENTS, equipmentId,
                "Détachement " + equipment.getReference() + " de " + from);
    }

    private Equipment find(Long id) {
        return equipmentRepository.findById(id).orElseThrow(() -> new NotFoundException("Équipement", id));
    }
}
