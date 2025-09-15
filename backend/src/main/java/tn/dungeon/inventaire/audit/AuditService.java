package tn.dungeon.inventaire.audit;

import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;
import tn.dungeon.inventaire.admin.Admin;
import tn.dungeon.inventaire.security.CurrentAdminService;

import java.time.Instant;

/**
 * Journalisation des actions des administrateurs (sprint 3).
 * {@link #record} est appelé par les services métier dans leur propre transaction :
 * si l'opération échoue, l'entrée de journal est annulée avec elle.
 */
@Service
@RequiredArgsConstructor
public class AuditService {

    private final AuditLogRepository repository;
    private final CurrentAdminService currentAdminService;

    @Transactional(propagation = Propagation.MANDATORY)
    public void record(AuditAction action, AuditModule module, Long resourceId, String targetLabel) {
        Admin admin = currentAdminService.currentAdmin();
        AuditLog log = new AuditLog();
        log.setOccurredAt(Instant.now());
        log.setAdmin(admin);
        log.setActorName(admin.getFullName());
        log.setAction(action);
        log.setModule(module);
        log.setResourceId(resourceId);
        log.setTargetLabel(targetLabel);
        log.setEndpoint(currentEndpoint());
        log.setSuccess(true);
        repository.save(log);
    }

    private static String currentEndpoint() {
        if (RequestContextHolder.getRequestAttributes() instanceof ServletRequestAttributes attrs) {
            HttpServletRequest req = attrs.getRequest();
            return req.getMethod() + " " + req.getRequestURI();
        }
        return null;
    }
}
