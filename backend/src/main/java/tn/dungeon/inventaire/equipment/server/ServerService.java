package tn.dungeon.inventaire.equipment.server;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tn.dungeon.inventaire.audit.AuditAction;
import tn.dungeon.inventaire.audit.AuditModule;
import tn.dungeon.inventaire.audit.AuditService;
import tn.dungeon.inventaire.common.exception.BusinessRuleException;
import tn.dungeon.inventaire.common.exception.NotFoundException;
import tn.dungeon.inventaire.equipment.EquipmentRepository;
import tn.dungeon.inventaire.equipment.server.dto.ServerDtos.ServerRequest;
import tn.dungeon.inventaire.equipment.server.dto.ServerDtos.ServerResponse;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ServerService {

    private final ServerRepository repository;
    private final EquipmentRepository equipmentRepository;
    private final AuditService auditService;

    @Transactional(readOnly = true)
    public List<ServerResponse> list() {
        return repository.findAllWithLocation().stream().map(ServerResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public ServerResponse get(Long id) {
        return ServerResponse.from(find(id));
    }

    @Transactional
    public ServerResponse create(ServerRequest req) {
        String name = req.name().trim().toUpperCase();
        if (equipmentRepository.existsByReferenceIgnoreCase(name)) {
            throw new BusinessRuleException("name", "Ce nom existe déjà.");
        }
        if (repository.existsByIpAddress(req.ipAddress().trim())) {
            throw new BusinessRuleException("ipAddress", "Cette adresse IP est déjà attribuée.");
        }
        Server s = new Server();
        apply(s, req);
        repository.save(s);
        auditService.record(AuditAction.CREATE, AuditModule.EQUIPEMENTS, s.getId(), "Serveur " + s.getReference());
        return ServerResponse.from(s);
    }

    @Transactional
    public ServerResponse update(Long id, ServerRequest req) {
        Server s = find(id);
        if (equipmentRepository.existsByReferenceIgnoreCaseAndIdNot(req.name().trim(), id)) {
            throw new BusinessRuleException("name", "Ce nom existe déjà.");
        }
        if (repository.existsByIpAddressAndIdNot(req.ipAddress().trim(), id)) {
            throw new BusinessRuleException("ipAddress", "Cette adresse IP est déjà attribuée.");
        }
        apply(s, req);
        auditService.record(AuditAction.UPDATE, AuditModule.EQUIPEMENTS, s.getId(), "Serveur " + s.getReference());
        return ServerResponse.from(s);
    }

    /** Supprime le serveur ; son unité redevient libre. */
    @Transactional
    public void delete(Long id) {
        Server s = find(id);
        repository.delete(s);
        auditService.record(AuditAction.DELETE, AuditModule.EQUIPEMENTS, id, "Serveur " + s.getReference());
    }

    private Server find(Long id) {
        return repository.findWithLocation(id).orElseThrow(() -> new NotFoundException("Serveur", id));
    }

    private static void apply(Server s, ServerRequest r) {
        s.setReference(r.name().trim().toUpperCase());
        s.setIpAddress(r.ipAddress().trim());
        s.setOperatingSystem(r.operatingSystem().trim());
        s.setCpuCores(r.cpuCores());
        s.setRamGb(r.ramGb());
        s.setState(r.state());
        s.setBrand(r.brand().trim());
        s.setModel(r.model().trim());
        s.setPurchaseDate(r.purchaseDate());
        s.setWarrantyEndDate(r.warrantyEndDate());
    }
}
