-- Administrateurs de l'inventaire, provisionnés à partir des jetons Auth0.
CREATE TABLE admins
(
    id               BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    auth_provider_id VARCHAR(255) NOT NULL UNIQUE,
    full_name        VARCHAR(255) NOT NULL,
    email            VARCHAR(255),
    provider         VARCHAR(30)  NOT NULL,
    picture_url      VARCHAR(512),
    mfa_enabled      BOOLEAN      NOT NULL DEFAULT FALSE,
    last_login_at    TIMESTAMPTZ,
    created_at       TIMESTAMPTZ  NOT NULL DEFAULT now()
);

COMMENT ON COLUMN admins.auth_provider_id IS 'Claim sub du jeton (ex. google-oauth2|123)';
