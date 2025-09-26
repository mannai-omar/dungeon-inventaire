package tn.dungeon.inventaire.equipment.storagebay;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tn.dungeon.inventaire.audit.AuditAction;
import tn.dungeon.inventaire.audit.AuditModule;
import tn.dungeon.inventaire.audit.AuditService;
import tn.dungeon.inventaire.common.exception.BusinessRuleException;
import tn.dungeon.inventaire.common.exception.NotFoundException;
import tn.dungeon.inventaire.disk.DiskRepository;
import tn.dungeon.inventaire.equipment.EquipmentRepository;
import tn.dungeon.inventaire.equipment.storagebay.dto.StorageBayDtos.StorageBayRequest;
import tn.dungeon.inventaire.equipment.storagebay.dto.StorageBayDtos.StorageBayResponse;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class StorageBayService {

    private final StorageBayRepository repository;
    private final EquipmentRepository equipmentRepository;
    private final DiskRepository diskRepository;
    private final AuditService auditService;

    @Transactional(readOnly = true)
    public List<StorageBayResponse> list() {
        Map<Long, Long> used = diskRepository.countByBay();
        return repository.findAllWithLocation().stream()
                .map(b -> StorageBayResponse.from(b, used.getOrDefault(b.getId(), 0L)))
                .toList();
    }

    @Transactional(readOnly = true)
    public StorageBayResponse get(Long id) {
        StorageBay b = find(id);
        return StorageBayResponse.from(b, diskRepository.countByStorageBayId(id));
    }

    @Transactional
    public StorageBayResponse create(StorageBayRequest req) {
        if (equipmentRepository.existsByReferenceIgnoreCase(req.reference().trim())) {
            throw new BusinessRuleException("reference", "Cette référence existe déjà.");
        }
        StorageBay b = new StorageBay();
        apply(b, req);
        repository.save(b);
        auditService.record(AuditAction.CREATE, AuditModule.BAIES_DE_STOCKAGE, b.getId(), b.getReference());
        return StorageBayResponse.from(b, 0);
    }

    @Transactional
    public StorageBayResponse update(Long id, StorageBayRequest req) {
        StorageBay b = find(id);
        if (equipmentRepository.existsByReferenceIgnoreCaseAndIdNot(req.reference().trim(), id)) {
            throw new BusinessRuleException("reference", "Cette référence existe déjà.");
        }
        long used = diskRepository.countByStorageBayId(id);
        if (req.maxDisks() < used) {
            throw new BusinessRuleException("maxDisks", "Au moins %d (disques déjà associés).".formatted(used));
        }
        apply(b, req);
        auditService.record(AuditAction.UPDATE, AuditModule.BAIES_DE_STOCKAGE, b.getId(), b.getReference());
        return StorageBayResponse.from(b, used);
    }

    /** Supprime la baie ; ses disques sont dissociés (et non supprimés). */
    @Transactional
    public void delete(Long id) {
        StorageBay b = find(id);
        diskRepository.detachAllFromBay(id);
        repository.delete(b);
        auditService.record(AuditAction.DELETE, AuditModule.BAIES_DE_STOCKAGE, id, b.getReference());
    }

    private StorageBay find(Long id) {
        return repository.findWithLocation(id).orElseThrow(() -> new NotFoundException("Baie de stockage", id));
    }

    private static void apply(StorageBay b, StorageBayRequest r) {
        b.setReference(r.reference().trim().toUpperCase());
        b.setBrand(r.brand().trim());
        b.setPurchaseDate(r.purchaseDate());
        b.setWarrantyEndDate(r.warrantyEndDate());
        b.setState(r.state());
        b.setMaxDisks(r.maxDisks());
        b.setBayType(r.bayType());
        b.setRaidLevel(r.raidLevel());
        b.setTechnology(r.technology().trim());
        b.setInterfaces(r.interfaces().trim());
    }
}
