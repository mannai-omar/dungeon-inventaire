package tn.dungeon.inventaire.audit;

import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;

import java.time.Instant;

/** Critères de filtrage du journal d'audit, combinables. */
final class AuditLogSpecifications {

    private AuditLogSpecifications() {
    }

    static Specification<AuditLog> actor(String actor) {
        return (root, q, cb) -> StringUtils.hasText(actor) ? cb.equal(root.get("actorName"), actor) : null;
    }

    static Specification<AuditLog> action(AuditAction action) {
        return (root, q, cb) -> action != null ? cb.equal(root.get("action"), action) : null;
    }

    static Specification<AuditLog> module(AuditModule module) {
        return (root, q, cb) -> module != null ? cb.equal(root.get("module"), module) : null;
    }

    static Specification<AuditLog> occurredFrom(Instant from) {
        return (root, q, cb) -> from != null ? cb.greaterThanOrEqualTo(root.get("occurredAt"), from) : null;
    }

    static Specification<AuditLog> occurredBefore(Instant to) {
        return (root, q, cb) -> to != null ? cb.lessThan(root.get("occurredAt"), to) : null;
    }

    static Specification<AuditLog> search(String text) {
        if (!StringUtils.hasText(text)) return (root, q, cb) -> null;
        String like = "%" + text.trim().toLowerCase() + "%";
        return (root, q, cb) -> cb.or(
                cb.like(cb.lower(root.get("targetLabel")), like),
                cb.like(cb.lower(root.get("actorName")), like),
                cb.like(cb.lower(root.get("endpoint")), like));
    }
}
