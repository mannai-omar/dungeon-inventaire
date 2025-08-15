package tn.dungeon.inventaire.admin;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.UUID;

/**
 * Session applicative d'un administrateur, ouverte après l'authentification SSO.
 * Les jetons eux-mêmes ne sont jamais stockés en base : ils restent dans la
 * session chiffrée côté frontend (pattern BFF).
 */
@Entity
@Table(name = "admin_sessions")
@Getter
@Setter
@NoArgsConstructor
public class AdminSession {

    @Id
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "admin_id")
    private Admin admin;

    @Column(nullable = false)
    private String provider;

    @Column(name = "ip_address")
    private String ipAddress;

    @Column(name = "user_agent", length = 512)
    private String userAgent;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "last_seen_at", nullable = false)
    private Instant lastSeenAt;

    @Column(name = "expires_at", nullable = false)
    private Instant expiresAt;

    @Column(name = "ended_at")
    private Instant endedAt;

    @Column(nullable = false)
    private boolean active;

    public boolean isValidAt(Instant now) {
        return active && expiresAt.isAfter(now);
    }
}
