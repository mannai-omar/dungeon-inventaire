package tn.dungeon.inventaire.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;

import java.time.Duration;
import java.util.List;

/**
 * Paramètres de sécurité de l'application (préfixe {@code app.security}).
 *
 * @param audience           identifiant de l'API déclarée dans Auth0 (claim {@code aud})
 * @param claimsNamespace    espace de noms des claims personnalisés (email, nom, rôles)
 * @param requireAdminRole   exige le rôle ADMIN dans le jeton
 * @param sessionTtl         durée de vie d'une session applicative
 * @param corsAllowedOrigins origines autorisées (Swagger / frontend)
 * @param devJwtSecret       secret HS256 du profil "dev" uniquement
 * @param devIssuer          émetteur attendu des jetons du profil "dev"
 */
@ConfigurationProperties("app.security")
public record SecurityProperties(
        String audience,
        @DefaultValue("https://dungeon.tn/") String claimsNamespace,
        @DefaultValue("true") boolean requireAdminRole,
        @DefaultValue("PT24H") Duration sessionTtl,
        @DefaultValue("http://localhost:3000") List<String> corsAllowedOrigins,
        String devJwtSecret,
        @DefaultValue("dungeon-dev") String devIssuer
) {
    public String claim(String name) {
        return claimsNamespace + name;
    }
}
