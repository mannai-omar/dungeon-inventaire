package tn.dungeon.inventaire.datacenter;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import tn.dungeon.inventaire.audit.AuditAction;
import tn.dungeon.inventaire.audit.AuditModule;
import tn.dungeon.inventaire.audit.AuditService;
import tn.dungeon.inventaire.common.exception.BusinessRuleException;
import tn.dungeon.inventaire.common.exception.NotFoundException;
import tn.dungeon.inventaire.datacenter.dto.DatacenterDtos.DatacenterRequest;
import tn.dungeon.inventaire.datacenter.dto.DatacenterDtos.DatacenterResponse;
import tn.dungeon.inventaire.rack.RackRepository;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class DatacenterService {

    private final DatacenterRepository repository;
    private final RackRepository rackRepository;
    private final AuditService auditService;

    @Transactional(readOnly = true)
    public List<DatacenterResponse> list(String q) {
        Map<Long, Long> racks = rackRepository.countByDatacenter();
        return repository.findAll(Sort.by("name")).stream()
                .filter(d -> matches(d, q))
                .map(d -> DatacenterResponse.from(d, racks.getOrDefault(d.getId(), 0L)))
                .toList();
    }

    @Transactional(readOnly = true)
    public DatacenterResponse get(Long id) {
        Datacenter d = find(id);
        return DatacenterResponse.from(d, rackRepository.countByDatacenterId(id));
    }

    @Transactional
    public DatacenterResponse create(DatacenterRequest req) {
        if (repository.existsByNameIgnoreCase(req.name().trim())) {
            throw new BusinessRuleException("name", "Un datacenter porte déjà ce nom.");
        }
        Datacenter d = new Datacenter();
        apply(d, req);
        repository.save(d);
        auditService.record(AuditAction.CREATE, AuditModule.DATACENTERS, d.getId(), d.getName());
        return DatacenterResponse.from(d, 0);
    }

    @Transactional
    public DatacenterResponse update(Long id, DatacenterRequest req) {
        Datacenter d = find(id);
        if (repository.existsByNameIgnoreCaseAndIdNot(req.name().trim(), id)) {
            throw new BusinessRuleException("name", "Un datacenter porte déjà ce nom.");
        }
        apply(d, req);
        auditService.record(AuditAction.UPDATE, AuditModule.DATACENTERS, d.getId(), d.getName());
        return DatacenterResponse.from(d, rackRepository.countByDatacenterId(id));
    }

    /** Un datacenter ne peut être supprimé que s'il ne contient plus d'armoire. */
    @Transactional
    public void delete(Long id) {
        Datacenter d = find(id);
        long racks = rackRepository.countByDatacenterId(id);
        if (racks > 0) {
            throw new BusinessRuleException("Impossible : %s contient encore %d armoire(s).".formatted(d.getName(), racks));
        }
        repository.delete(d);
        auditService.record(AuditAction.DELETE, AuditModule.DATACENTERS, id, d.getName());
    }

    Datacenter find(Long id) {
        return repository.findById(id).orElseThrow(() -> new NotFoundException("Centre de données", id));
    }

    private static void apply(Datacenter d, DatacenterRequest r) {
        d.setName(r.name().trim());
        d.setAddress(r.address().trim());
        d.setTechnicalContact(StringUtils.hasText(r.technicalContact()) ? r.technicalContact().trim() : null);
        d.setServerCapacity(r.serverCapacity());
        d.setDescription(r.description());
        d.setOpenedOn(r.openedOn());
        d.setLatitude(r.latitude());
        d.setLongitude(r.longitude());
        if (r.status() != null) d.setStatus(r.status());
    }

    private static boolean matches(Datacenter d, String q) {
        if (!StringUtils.hasText(q)) return true;
        String s = q.toLowerCase();
        return d.getName().toLowerCase().contains(s) || d.getAddress().toLowerCase().contains(s);
    }
}
