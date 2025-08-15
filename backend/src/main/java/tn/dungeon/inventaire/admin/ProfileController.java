package tn.dungeon.inventaire.admin;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import tn.dungeon.inventaire.admin.dto.AdminDtos.ProfileResponse;
import tn.dungeon.inventaire.admin.dto.AdminDtos.SessionResponse;
import tn.dungeon.inventaire.security.SessionValidationFilter;

import java.util.List;
import java.util.UUID;

@Tag(name = "Authentification", description = "Profil de l'administrateur et sessions")
@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ProfileController {

    private final ProfileService profileService;
    private final SessionService sessionService;

    @Operation(summary = "Profil de l'administrateur connecté (identifié depuis le jeton)")
    @GetMapping("/users/me")
    public ProfileResponse me() {
        return profileService.profile();
    }

    @Operation(summary = "Ouvrir une session applicative après la connexion SSO")
    @PostMapping("/auth/sessions")
    @ResponseStatus(HttpStatus.CREATED)
    public SessionResponse openSession(HttpServletRequest request,
                                       @RequestHeader(value = "User-Agent", required = false) String userAgent) {
        String forwarded = request.getHeader("X-Forwarded-For");
        String ip = forwarded != null ? forwarded.split(",")[0].trim() : request.getRemoteAddr();
        return sessionService.open(userAgent, ip);
    }

    @Operation(summary = "Sessions actives de l'administrateur connecté")
    @GetMapping("/auth/sessions")
    public List<SessionResponse> sessions(@RequestHeader(value = SessionValidationFilter.SESSION_HEADER, required = false) UUID current) {
        return sessionService.activeSessions(current);
    }

    @Operation(summary = "Révoquer une session (ou se déconnecter avec logout=true)")
    @DeleteMapping("/auth/sessions/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void revoke(@PathVariable UUID id, @RequestParam(defaultValue = "false") boolean logout) {
        sessionService.revoke(id, logout);
    }
}
