package tn.dungeon.inventaire.admin;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import tn.dungeon.inventaire.admin.dto.AdminDtos.ProfileResponse;

@Tag(name = "Authentification", description = "Profil de l'administrateur et sessions")
@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ProfileController {

    private final ProfileService profileService;

    @Operation(summary = "Profil de l'administrateur connecté (identifié depuis le jeton)")
    @GetMapping("/users/me")
    public ProfileResponse me() {
        return profileService.profile();
    }
}
