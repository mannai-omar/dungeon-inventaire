package tn.dungeon.inventaire.admin;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tn.dungeon.inventaire.admin.dto.AdminDtos.SessionResponse;
import tn.dungeon.inventaire.audit.AuditAction;
import tn.dungeon.inventaire.audit.AuditModule;
import tn.dungeon.inventaire.audit.AuditService;
import tn.dungeon.inventaire.common.exception.NotFoundException;
import tn.dungeon.inventaire.config.SecurityProperties;
import tn.dungeon.inventaire.security.CurrentAdminService;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

/** Cycle de vie des sessions applicatives de l'administrateur connecté. */
@Service
@RequiredArgsConstructor
public class SessionService {

    private final CurrentAdminService currentAdminService;
    private final AdminSessionRepository sessionRepository;
    private final AuditService auditService;
    private final SecurityProperties props;

    /** Ouvre une session après une authentification SSO réussie (appelé par le frontend au retour d'Auth0). */
    @Transactional
    public SessionResponse open(String userAgent, String ipAddress) {
        Admin admin = currentAdminService.currentAdmin();
        Instant now = Instant.now();
        admin.setLastLoginAt(now);

        AdminSession s = new AdminSession();
        s.setId(UUID.randomUUID());
        s.setAdmin(admin);
        s.setProvider(admin.getProvider());
        s.setUserAgent(truncate(userAgent, 512));
        s.setIpAddress(ipAddress);
        s.setCreatedAt(now);
        s.setLastSeenAt(now);
        s.setExpiresAt(now.plus(props.sessionTtl()));
        s.setActive(true);
        sessionRepository.save(s);

        auditService.record(AuditAction.READ, AuditModule.AUTHENTIFICATION, admin.getId(),
                "Connexion SSO (" + admin.getProvider() + ")");
        return toResponse(s, s.getId());
    }

    @Transactional
    public List<SessionResponse> activeSessions(UUID currentSessionId) {
        Admin admin = currentAdminService.currentAdmin();
        return sessionRepository.findActiveByAdmin(admin.getId(), Instant.now()).stream()
                .map(s -> toResponse(s, currentSessionId)).toList();
    }

    /** Révoque une session de l'administrateur courant (déconnexion ou révocation depuis le profil). */
    @Transactional
    public void revoke(UUID sessionId, boolean isLogout) {
        Admin admin = currentAdminService.currentAdmin();
        AdminSession s = sessionRepository.findByIdAndAdminId(sessionId, admin.getId())
                .orElseThrow(() -> new NotFoundException("Session", sessionId));
        if (!s.isActive()) return;
        s.setActive(false);
        s.setEndedAt(Instant.now());
        auditService.record(AuditAction.DELETE, AuditModule.AUTHENTIFICATION, admin.getId(),
                (isLogout ? "Déconnexion" : "Révocation de session") + " (" + UserAgentParser.describe(s.getUserAgent()) + ")");
    }

    private static SessionResponse toResponse(AdminSession s, UUID current) {
        return new SessionResponse(s.getId(), s.getProvider(), UserAgentParser.describe(s.getUserAgent()),
                s.getIpAddress(), s.getCreatedAt(), s.getLastSeenAt(), s.getExpiresAt(), s.getId().equals(current));
    }

    private static String truncate(String value, int max) {
        return value == null || value.length() <= max ? value : value.substring(0, max);
    }
}
