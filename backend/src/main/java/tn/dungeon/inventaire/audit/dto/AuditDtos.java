package tn.dungeon.inventaire.audit.dto;

import tn.dungeon.inventaire.audit.AuditAction;
import tn.dungeon.inventaire.audit.AuditLog;
import tn.dungeon.inventaire.audit.AuditModule;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

/** DTO du module d'audit. */
public final class AuditDtos {

    private AuditDtos() {
    }

    public record AuditLogResponse(Long id, Instant occurredAt, String actorName, AuditAction action,
                                   AuditModule module, Long resourceId, String targetLabel,
                                   String endpoint, boolean success) {
        public static AuditLogResponse from(AuditLog log) {
            return new AuditLogResponse(log.getId(), log.getOccurredAt(), log.getActorName(), log.getAction(),
                    log.getModule(), log.getResourceId(), log.getTargetLabel(), log.getEndpoint(), log.isSuccess());
        }
    }

    /** Critères de recherche (tous optionnels) ; les dates sont inclusives. */
    public record AuditLogFilter(String actor, AuditAction action, AuditModule module,
                                 LocalDate from, LocalDate to, String q) {
    }

    public record AuditSummaryResponse(long total, long today, long createdToday,
                                       long updatedToday, long deletedToday) {
    }

    public record AuditFacetsResponse(List<String> actors, List<AuditModule> modules) {
    }
}
