package tn.dungeon.inventaire.admin;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tn.dungeon.inventaire.admin.dto.AdminDtos.ProfileResponse;
import tn.dungeon.inventaire.security.CurrentAdminService;

import java.util.List;

/** Profil de l'administrateur connecté, identifié à partir de son jeton. */
@Service
@RequiredArgsConstructor
public class ProfileService {

    private final CurrentAdminService currentAdminService;

    @Transactional
    public ProfileResponse profile() {
        Admin a = currentAdminService.currentAdmin();
        List<String> roles = currentAdminService.currentAuthorities().stream()
                .filter(r -> r.startsWith("ROLE_")).map(r -> r.substring(5)).toList();
        return new ProfileResponse(a.getId(), a.getFullName(), a.getEmail(), a.getProvider(), a.getPictureUrl(),
                a.isMfaEnabled(), a.getLastLoginAt(), roles);
    }
}
