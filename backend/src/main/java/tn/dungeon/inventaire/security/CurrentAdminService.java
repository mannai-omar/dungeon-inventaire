package tn.dungeon.inventaire.security;

import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tn.dungeon.inventaire.admin.Admin;
import tn.dungeon.inventaire.admin.AdminRepository;
import tn.dungeon.inventaire.config.SecurityProperties;

import java.util.List;
import java.util.Optional;

/**
 * Identifie l'administrateur à partir du jeton de la requête courante
 * et le provisionne en base à sa première connexion.
 */
@Service
@RequiredArgsConstructor
public class CurrentAdminService {

    private final AdminRepository adminRepository;
    private final SecurityProperties props;

    public Optional<Jwt> currentJwt() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof Jwt jwt) {
            return Optional.of(jwt);
        }
        return Optional.empty();
    }

    public List<String> currentAuthorities() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return auth == null ? List.of() : auth.getAuthorities().stream().map(GrantedAuthority::getAuthority).toList();
    }

    /** Administrateur courant ; le crée ou met à jour son profil à partir des claims. */
    @Transactional
    public Admin currentAdmin() {
        Jwt jwt = currentJwt().orElseThrow(() -> new IllegalStateException("Aucun utilisateur authentifié"));
        Admin admin = adminRepository.findByAuthProviderId(jwt.getSubject()).orElseGet(() -> {
            Admin created = new Admin();
            created.setAuthProviderId(jwt.getSubject());
            created.setProvider(providerOf(jwt.getSubject()));
            return created;
        });
        String name = claim(jwt, "name");
        String email = claim(jwt, "email");
        String picture = claim(jwt, "picture");
        if (name != null) admin.setFullName(name);
        if (admin.getFullName() == null) admin.setFullName(email != null ? email : jwt.getSubject());
        if (email != null) admin.setEmail(email);
        if (picture != null) admin.setPictureUrl(picture);
        return adminRepository.save(admin);
    }

    /** Lit un claim personnalisé (avec espace de noms) puis, à défaut, le claim standard. */
    private String claim(Jwt jwt, String name) {
        String value = jwt.getClaimAsString(props.claim(name));
        return value != null ? value : jwt.getClaimAsString(name);
    }

    /** Déduit le fournisseur de connexion du préfixe du {@code sub} Auth0. */
    public static String providerOf(String subject) {
        if (subject == null) return "Auth0";
        String prefix = subject.contains("|") ? subject.substring(0, subject.indexOf('|')) : subject;
        return switch (prefix) {
            case "google-oauth2" -> "Google";
            case "github" -> "GitHub";
            case "dev" -> "Dev";
            default -> "Auth0";
        };
    }
}
