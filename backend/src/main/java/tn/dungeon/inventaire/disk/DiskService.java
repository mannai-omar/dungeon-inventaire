package tn.dungeon.inventaire.disk;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tn.dungeon.inventaire.audit.AuditAction;
import tn.dungeon.inventaire.audit.AuditModule;
import tn.dungeon.inventaire.audit.AuditService;
import tn.dungeon.inventaire.common.exception.BusinessRuleException;
import tn.dungeon.inventaire.common.exception.NotFoundException;
import tn.dungeon.inventaire.disk.dto.DiskDtos.DiskRequest;
import tn.dungeon.inventaire.disk.dto.DiskDtos.DiskResponse;
import tn.dungeon.inventaire.equipment.storagebay.StorageBay;
import tn.dungeon.inventaire.equipment.storagebay.StorageBayRepository;

import java.util.List;
import java.util.Objects;

/** Gestion des disques et de leur association aux baies (contrôle de capacité). */
@Service
@RequiredArgsConstructor
public class DiskService {

    private final DiskRepository repository;
    private final StorageBayRepository bayRepository;
    private final AuditService auditService;

    @Transactional(readOnly = true)
    public List<DiskResponse> list() {
        return repository.findAllWithBay().stream().map(DiskResponse::from).toList();
    }

    @Transactional
    public DiskResponse create(DiskRequest req) {
        if (repository.existsByReferenceIgnoreCase(req.reference().trim())) {
            throw new BusinessRuleException("reference", "Cette référence existe déjà.");
        }
        Disk d = new Disk();
        apply(d, req);
        d.setStorageBay(req.storageBayId() == null ? null : lockBayWithFreeSlot(req.storageBayId(), null, "storageBayId"));
        repository.save(d);
        auditService.record(AuditAction.CREATE, AuditModule.DISQUES, d.getId(), d.getReference());
        return DiskResponse.from(d);
    }

    @Transactional
    public DiskResponse update(Long id, DiskRequest req) {
        Disk d = find(id);
        if (repository.existsByReferenceIgnoreCaseAndIdNot(req.reference().trim(), id)) {
            throw new BusinessRuleException("reference", "Cette référence existe déjà.");
        }
        apply(d, req);
        Long currentBay = d.getStorageBay() == null ? null : d.getStorageBay().getId();
        if (!Objects.equals(currentBay, req.storageBayId())) {
            d.setStorageBay(req.storageBayId() == null ? null : lockBayWithFreeSlot(req.storageBayId(), id, "storageBayId"));
        }
        auditService.record(AuditAction.UPDATE, AuditModule.DISQUES, d.getId(), d.getReference());
        return DiskResponse.from(d);
    }

    @Transactional
    public DiskResponse attach(Long id, Long bayId) {
        Disk d = find(id);
        if (d.getStorageBay() != null && d.getStorageBay().getId().equals(bayId)) {
            return DiskResponse.from(d);
        }
        StorageBay bay = lockBayWithFreeSlot(bayId, id, "storageBayId");
        d.setStorageBay(bay);
        auditService.record(AuditAction.UPDATE, AuditModule.DISQUES, id, d.getReference() + " → " + bay.getReference());
        return DiskResponse.from(d);
    }

    @Transactional
    public DiskResponse detach(Long id) {
        Disk d = find(id);
        if (d.getStorageBay() == null) {
            throw new BusinessRuleException("Le disque %s n'est associé à aucune baie.".formatted(d.getReference()));
        }
        String bay = d.getStorageBay().getReference();
        d.setStorageBay(null);
        auditService.record(AuditAction.UPDATE, AuditModule.DISQUES, id, d.getReference() + " désaffecté de " + bay);
        return DiskResponse.from(d);
    }

    @Transactional
    public void delete(Long id) {
        Disk d = find(id);
        repository.delete(d);
        auditService.record(AuditAction.DELETE, AuditModule.DISQUES, id, d.getReference());
    }

    /**
     * Verrouille la baie puis vérifie qu'il reste un emplacement libre.
     * Le verrou empêche deux ajouts simultanés de dépasser la capacité.
     */
    private StorageBay lockBayWithFreeSlot(Long bayId, Long diskId, String field) {
        StorageBay bay = bayRepository.findByIdForUpdate(bayId)
                .orElseThrow(() -> new BusinessRuleException(field, "Baie de stockage introuvable."));
        long used = repository.countByStorageBayId(bayId);
        if (used >= bay.getMaxDisks()) {
            throw new BusinessRuleException(field, "La baie %s est pleine (%d/%d).".formatted(bay.getReference(), used, bay.getMaxDisks()));
        }
        return bay;
    }

    private Disk find(Long id) {
        return repository.findWithBay(id).orElseThrow(() -> new NotFoundException("Disque", id));
    }

    private static void apply(Disk d, DiskRequest r) {
        d.setReference(r.reference().trim().toUpperCase());
        d.setDiskType(r.diskType());
        d.setCapacityGb(r.capacityGb());
        d.setSpeedMbps(r.speedMbps());
        d.setState(r.state());
        d.setHealth(r.health() == null ? 100 : r.health());
        d.setUtilization(r.utilization() == null ? 0 : r.utilization());
    }
}
