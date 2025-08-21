package tn.dungeon.inventaire.datacenter;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import tn.dungeon.inventaire.common.exception.BusinessRuleException;
import tn.dungeon.inventaire.common.exception.NotFoundException;
import tn.dungeon.inventaire.datacenter.dto.DatacenterDtos.DatacenterRequest;
import tn.dungeon.inventaire.datacenter.dto.DatacenterDtos.DatacenterResponse;

import java.util.List;

@Service
@RequiredArgsConstructor
public class DatacenterService {

    private final DatacenterRepository repository;

    @Transactional(readOnly = true)
    public List<DatacenterResponse> list(String q) {
        return repository.findAll(Sort.by("name")).stream()
                .filter(d -> matches(d, q))
                .map(DatacenterResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public DatacenterResponse get(Long id) {
        return DatacenterResponse.from(find(id));
    }

    @Transactional
    public DatacenterResponse create(DatacenterRequest req) {
        if (repository.existsByNameIgnoreCase(req.name().trim())) {
            throw new BusinessRuleException("name", "Un datacenter porte déjà ce nom.");
        }
        Datacenter d = new Datacenter();
        apply(d, req);
        repository.save(d);
        return DatacenterResponse.from(d);
    }

    @Transactional
    public DatacenterResponse update(Long id, DatacenterRequest req) {
        Datacenter d = find(id);
        if (repository.existsByNameIgnoreCaseAndIdNot(req.name().trim(), id)) {
            throw new BusinessRuleException("name", "Un datacenter porte déjà ce nom.");
        }
        apply(d, req);
        return DatacenterResponse.from(d);
    }

    @Transactional
    public void delete(Long id) {
        repository.delete(find(id));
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
