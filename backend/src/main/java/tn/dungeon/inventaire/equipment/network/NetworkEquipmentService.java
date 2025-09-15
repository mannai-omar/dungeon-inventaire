package tn.dungeon.inventaire.equipment.network;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tn.dungeon.inventaire.audit.AuditAction;
import tn.dungeon.inventaire.audit.AuditModule;
import tn.dungeon.inventaire.audit.AuditService;
import tn.dungeon.inventaire.common.domain.OperationalState;
import tn.dungeon.inventaire.common.exception.BusinessRuleException;
import tn.dungeon.inventaire.common.exception.NotFoundException;
import tn.dungeon.inventaire.equipment.EquipmentRepository;
import tn.dungeon.inventaire.equipment.network.dto.NetworkEquipmentDtos.NetworkEquipmentRequest;
import tn.dungeon.inventaire.equipment.network.dto.NetworkEquipmentDtos.NetworkEquipmentResponse;
import tn.dungeon.inventaire.unit.RackUnit;
import tn.dungeon.inventaire.unit.UnitService;

import java.util.List;
import java.util.Objects;

@Service
@RequiredArgsConstructor
public class NetworkEquipmentService {

    private final NetworkEquipmentRepository repository;
    private final EquipmentRepository equipmentRepository;
    private final UnitService unitService;
    private final AuditService auditService;

    /** Liste filtrable par type, état et centre de données (panneau de filtres avancés). */
    @Transactional(readOnly = true)
    public List<NetworkEquipmentResponse> list(NetworkType type, OperationalState state, Long datacenterId) {
        return repository.findAllWithLocation().stream()
                .filter(n -> type == null || n.getNetworkType() == type)
                .filter(n -> state == null || n.getState() == state)
                .filter(n -> datacenterId == null || (n.getUnit() != null
                        && n.getUnit().getRack().getDatacenter().getId().equals(datacenterId)))
                .map(NetworkEquipmentResponse::from)
                .toList();
    }

    @Transactional
    public NetworkEquipmentResponse create(NetworkEquipmentRequest req) {
        if (equipmentRepository.existsByReferenceIgnoreCase(req.reference().trim())) {
            throw new BusinessRuleException("reference", "Cette référence existe déjà.");
        }
        NetworkEquipment n = new NetworkEquipment();
        apply(n, req);
        placeIn(n, req.unitId());
        repository.save(n);
        auditService.record(AuditAction.CREATE, AuditModule.EQUIPEMENTS, n.getId(), n.getReference());
        return NetworkEquipmentResponse.from(n);
    }

    @Transactional
    public NetworkEquipmentResponse update(Long id, NetworkEquipmentRequest req) {
        NetworkEquipment n = find(id);
        if (equipmentRepository.existsByReferenceIgnoreCaseAndIdNot(req.reference().trim(), id)) {
            throw new BusinessRuleException("reference", "Cette référence existe déjà.");
        }
        apply(n, req);
        Long currentUnit = n.getUnit() == null ? null : n.getUnit().getId();
        if (!Objects.equals(currentUnit, req.unitId())) {
            placeIn(n, req.unitId());
        }
        auditService.record(AuditAction.UPDATE, AuditModule.EQUIPEMENTS, n.getId(), n.getReference());
        return NetworkEquipmentResponse.from(n);
    }

    @Transactional
    public void delete(Long id) {
        NetworkEquipment n = find(id);
        repository.delete(n);
        auditService.record(AuditAction.DELETE, AuditModule.EQUIPEMENTS, id, n.getReference());
    }

    private void placeIn(NetworkEquipment n, Long unitId) {
        if (unitId == null) {
            n.detach();
            return;
        }
        RackUnit unit = unitService.find(unitId);
        equipmentRepository.findByUnitId(unitId)
                .filter(other -> !other.getId().equals(n.getId()))
                .ifPresent(other -> {
                    throw new BusinessRuleException("unitId",
                            "L'unité %s est déjà occupée par %s.".formatted(unit.getReference(), other.getReference()));
                });
        n.assignTo(unit);
    }

    private NetworkEquipment find(Long id) {
        return repository.findWithLocation(id).orElseThrow(() -> new NotFoundException("Équipement réseau", id));
    }

    private static void apply(NetworkEquipment n, NetworkEquipmentRequest r) {
        n.setReference(r.reference().trim().toUpperCase());
        n.setBrand(r.brand().trim());
        n.setPurchaseDate(r.purchaseDate());
        n.setWarrantyEndDate(r.warrantyEndDate());
        n.setNetworkType(r.networkType());
        n.setState(r.state());
    }
}
