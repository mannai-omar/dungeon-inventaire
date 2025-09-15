package tn.dungeon.inventaire.rack;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import tn.dungeon.inventaire.audit.AuditAction;
import tn.dungeon.inventaire.audit.AuditModule;
import tn.dungeon.inventaire.audit.AuditService;
import tn.dungeon.inventaire.common.domain.OperationalState;
import tn.dungeon.inventaire.common.exception.BusinessRuleException;
import tn.dungeon.inventaire.common.exception.NotFoundException;
import tn.dungeon.inventaire.datacenter.Datacenter;
import tn.dungeon.inventaire.datacenter.DatacenterRepository;
import tn.dungeon.inventaire.equipment.EquipmentRepository;
import tn.dungeon.inventaire.rack.dto.RackDtos.RackRequest;
import tn.dungeon.inventaire.rack.dto.RackDtos.RackResponse;
import tn.dungeon.inventaire.rack.dto.RackDtos.RackStatsResponse;
import tn.dungeon.inventaire.unit.RackUnitRepository;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class RackService {

    private final RackRepository repository;
    private final DatacenterRepository datacenterRepository;
    private final RackUnitRepository unitRepository;
    private final EquipmentRepository equipmentRepository;
    private final AuditService auditService;

    @Transactional(readOnly = true)
    public List<RackResponse> list(Long datacenterId, OperationalState state, String q) {
        Map<Long, Long> used = unitRepository.countByRack();
        return repository.findAllWithDatacenter().stream()
                .filter(r -> datacenterId == null || r.getDatacenter().getId().equals(datacenterId))
                .filter(r -> state == null || r.getState() == state)
                .filter(r -> !StringUtils.hasText(q) || r.getReference().toLowerCase().contains(q.toLowerCase()))
                .map(r -> RackResponse.from(r, used.getOrDefault(r.getId(), 0L)))
                .toList();
    }

    @Transactional(readOnly = true)
    public RackStatsResponse stats() {
        long racks = repository.count();
        long capacity = repository.findAll().stream().mapToLong(Rack::getCapacityUnits).sum();
        long used = unitRepository.count();
        int rate = capacity == 0 ? 0 : Math.round(used * 100f / capacity);
        return new RackStatsResponse(racks, used, capacity - used, rate);
    }

    @Transactional(readOnly = true)
    public RackResponse get(Long id) {
        Rack r = repository.findWithDatacenter(id).orElseThrow(() -> new NotFoundException("Armoire", id));
        return RackResponse.from(r, unitRepository.countByRackId(id));
    }

    @Transactional
    public RackResponse create(RackRequest req) {
        if (repository.existsByReferenceIgnoreCase(req.reference().trim())) {
            throw new BusinessRuleException("reference", "Cette référence existe déjà.");
        }
        Rack r = new Rack();
        apply(r, req);
        repository.save(r);
        auditService.record(AuditAction.CREATE, AuditModule.ARMOIRES, r.getId(), r.getReference());
        return RackResponse.from(r, 0);
    }

    @Transactional
    public RackResponse update(Long id, RackRequest req) {
        Rack r = find(id);
        if (repository.existsByReferenceIgnoreCaseAndIdNot(req.reference().trim(), id)) {
            throw new BusinessRuleException("reference", "Cette référence existe déjà.");
        }
        apply(r, req);
        auditService.record(AuditAction.UPDATE, AuditModule.ARMOIRES, r.getId(), r.getReference());
        return RackResponse.from(r, unitRepository.countByRackId(id));
    }

    /** Supprime l'armoire et ses unités ; les équipements installés sont détachés (non supprimés). */
    @Transactional
    public void delete(Long id) {
        Rack r = find(id);
        equipmentRepository.detachAllFromRack(id);
        unitRepository.deleteAllByRackId(id);
        repository.delete(r);
        auditService.record(AuditAction.DELETE, AuditModule.ARMOIRES, id, r.getReference());
    }

    public Rack find(Long id) {
        return repository.findById(id).orElseThrow(() -> new NotFoundException("Armoire", id));
    }

    private void apply(Rack r, RackRequest req) {
        Datacenter dc = datacenterRepository.findById(req.datacenterId())
                .orElseThrow(() -> new BusinessRuleException("datacenterId", "Centre de données introuvable."));
        r.setDatacenter(dc);
        r.setReference(req.reference().trim().toUpperCase());
        r.setMaxTemperature(req.maxTemperature());
        r.setState(req.state());
    }
}
