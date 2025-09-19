package tn.dungeon.inventaire.audit;

import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;
import tn.dungeon.inventaire.admin.Admin;
import tn.dungeon.inventaire.audit.dto.AuditDtos.AuditFacetsResponse;
import tn.dungeon.inventaire.audit.dto.AuditDtos.AuditLogFilter;
import tn.dungeon.inventaire.audit.dto.AuditDtos.AuditLogResponse;
import tn.dungeon.inventaire.audit.dto.AuditDtos.AuditSummaryResponse;
import tn.dungeon.inventaire.common.web.PageResponse;
import tn.dungeon.inventaire.security.CurrentAdminService;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.EnumMap;
import java.util.Map;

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

    @Value("${app.time-zone:Africa/Tunis}")
    private ZoneId zone;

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

    @Transactional(readOnly = true)
    public PageResponse<AuditLogResponse> search(AuditLogFilter f, Pageable pageable) {
        Specification<AuditLog> spec = Specification.where(AuditLogSpecifications.actor(f.actor()))
                .and(AuditLogSpecifications.action(f.action()))
                .and(AuditLogSpecifications.module(f.module()))
                .and(AuditLogSpecifications.occurredFrom(startOf(f.from())))
                .and(AuditLogSpecifications.occurredBefore(f.to() == null ? null : startOf(f.to().plusDays(1))))
                .and(AuditLogSpecifications.search(f.q()));
        return PageResponse.of(repository.findAll(spec, pageable), AuditLogResponse::from);
    }

    @Transactional(readOnly = true)
    public AuditSummaryResponse summary() {
        Map<AuditAction, Long> today = new EnumMap<>(AuditAction.class);
        repository.countByActionSince(startOf(LocalDate.now(zone)))
                .forEach(c -> today.put(c.getAction(), c.getTotal()));
        long todayTotal = today.values().stream().mapToLong(Long::longValue).sum();
        return new AuditSummaryResponse(repository.count(), todayTotal,
                today.getOrDefault(AuditAction.CREATE, 0L),
                today.getOrDefault(AuditAction.UPDATE, 0L),
                today.getOrDefault(AuditAction.DELETE, 0L));
    }

    @Transactional(readOnly = true)
    public AuditFacetsResponse facets() {
        return new AuditFacetsResponse(repository.findDistinctActors(), repository.findDistinctModules());
    }

    private Instant startOf(LocalDate date) {
        return date == null ? null : date.atStartOfDay(zone).toInstant();
    }

    private static String currentEndpoint() {
        if (RequestContextHolder.getRequestAttributes() instanceof ServletRequestAttributes attrs) {
            HttpServletRequest req = attrs.getRequest();
            return req.getMethod() + " " + req.getRequestURI();
        }
        return null;
    }
}
