-- Sessions applicatives ouvertes après l'authentification SSO.
-- Aucun jeton n'est stocké en base : ils restent dans la session chiffrée du frontend.
CREATE TABLE admin_sessions
(
    id           UUID PRIMARY KEY,
    admin_id     BIGINT       NOT NULL REFERENCES admins (id) ON DELETE CASCADE,
    provider     VARCHAR(30)  NOT NULL,
    ip_address   VARCHAR(64),
    user_agent   VARCHAR(512),
    created_at   TIMESTAMPTZ  NOT NULL,
    last_seen_at TIMESTAMPTZ  NOT NULL,
    expires_at   TIMESTAMPTZ  NOT NULL,
    ended_at     TIMESTAMPTZ,
    active       BOOLEAN      NOT NULL
);

CREATE INDEX idx_admin_sessions_admin_active ON admin_sessions (admin_id, active);
