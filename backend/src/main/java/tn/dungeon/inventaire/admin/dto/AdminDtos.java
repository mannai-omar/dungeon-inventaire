package tn.dungeon.inventaire.admin.dto;

import java.time.Instant;
import java.util.List;

/** DTO du profil administrateur. */
public final class AdminDtos {

    private AdminDtos() {
    }

    public record ProfileResponse(Long id, String fullName, String email, String provider, String pictureUrl,
                                  boolean mfaEnabled, Instant lastLoginAt, List<String> roles) {
    }
}
