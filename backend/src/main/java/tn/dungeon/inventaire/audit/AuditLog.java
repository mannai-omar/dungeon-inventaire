package tn.dungeon.inventaire.audit;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import tn.dungeon.inventaire.admin.Admin;

import java.time.Instant;

/**
 * Entrée du journal d'audit. Le nom de l'acteur est copié au moment de l'action
 * pour que l'historique reste lisible même si le compte évolue.
 */
@Entity
@Table(name = "audit_logs")
@Getter
@Setter
@NoArgsConstructor
public class AuditLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "occurred_at", nullable = false)
    private Instant occurredAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "admin_id")
    private Admin admin;

    @Column(name = "actor_name", nullable = false)
    private String actorName;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 16)
    private AuditAction action;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 32)
    private AuditModule module;

    /** Identifiant de la ressource ciblée (ressourceCibleeId). */
    @Column(name = "resource_id")
    private Long resourceId;

    /** Libellé lisible de l'élément concerné, ex. « SRV-41 → ARM-12 · U023 ». */
    @Column(name = "target_label", nullable = false)
    private String targetLabel;

    /** Requête HTTP à l'origine de l'action, ex. « PUT /api/racks/14 ». */
    private String endpoint;

    @Column(nullable = false)
    private boolean success = true;
}
