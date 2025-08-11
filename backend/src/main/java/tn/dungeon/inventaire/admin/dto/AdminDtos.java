package tn.dungeon.inventaire.admin.dto;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

/** DTO du profil administrateur et des sessions. */
public final class AdminDtos {

    private AdminDtos() {
    }

    public record ProfileResponse(Long id, String fullName, String email, String provider, String pictureUrl,
                                  boolean mfaEnabled, Instant lastLoginAt, List<String> roles) {
    }

    public record SessionResponse(UUID id, String provider, String device, String ipAddress,
                                  Instant createdAt, Instant lastSeenAt, Instant expiresAt, boolean current) {
    }
}
