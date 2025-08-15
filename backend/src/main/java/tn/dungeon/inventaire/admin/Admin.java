package tn.dungeon.inventaire.admin;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;

/**
 * Administrateur de l'inventaire. Le compte est provisionné automatiquement
 * à la première requête authentifiée, à partir des claims du jeton Auth0.
 */
@Entity
@Table(name = "admins")
@Getter
@Setter
@NoArgsConstructor
public class Admin {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Identifiant chez le fournisseur d'identité (claim {@code sub}), ex. {@code google-oauth2|1234}. */
    @Column(name = "auth_provider_id", nullable = false, unique = true)
    private String authProviderId;

    @Column(name = "full_name", nullable = false)
    private String fullName;

    private String email;

    /** Fournisseur de connexion : Google, GitHub, Auth0 ou Dev. */
    @Column(nullable = false)
    private String provider;

    @Column(name = "picture_url")
    private String pictureUrl;

    /** Prévu par la conception (MFA) ; l'activation est une perspective du projet. */
    @Column(name = "mfa_enabled", nullable = false)
    private boolean mfaEnabled;

    @Column(name = "last_login_at")
    private Instant lastLoginAt;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;
}
