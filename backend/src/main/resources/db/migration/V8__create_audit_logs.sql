-- Journal d'audit : une entrée par action d'un administrateur.
CREATE TABLE audit_logs
(
    id           BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    occurred_at  TIMESTAMPTZ  NOT NULL,
    admin_id     BIGINT REFERENCES admins (id) ON DELETE SET NULL,
    -- Nom copié au moment de l'action : l'historique reste lisible si le compte évolue.
    actor_name   VARCHAR(255) NOT NULL,
    action       VARCHAR(16)  NOT NULL CHECK (action IN ('CREATE', 'UPDATE', 'DELETE', 'READ')),
    module       VARCHAR(32)  NOT NULL,
    resource_id  BIGINT,
    target_label VARCHAR(255) NOT NULL,
    endpoint     VARCHAR(255),
    success      BOOLEAN      NOT NULL DEFAULT TRUE
);

CREATE INDEX idx_audit_logs_occurred_at ON audit_logs (occurred_at DESC);
CREATE INDEX idx_audit_logs_action ON audit_logs (action);
CREATE INDEX idx_audit_logs_module ON audit_logs (module);
CREATE INDEX idx_audit_logs_actor ON audit_logs (actor_name);
