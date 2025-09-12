-- Équipements installables dans une unité (héritage JOINED : table racine + une table par type).
CREATE TABLE equipments
(
    id                BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    dtype             VARCHAR(31) NOT NULL,
    reference         VARCHAR(60) NOT NULL,
    brand             VARCHAR(60) NOT NULL,
    state             VARCHAR(40) NOT NULL,
    purchase_date     DATE,
    warranty_end_date DATE,
    -- Une unité accueille au plus un équipement ; la suppression d'une unité détache l'équipement.
    unit_id           BIGINT UNIQUE REFERENCES rack_units (id) ON DELETE SET NULL,
    assigned_at       TIMESTAMPTZ,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX uq_equipments_reference ON equipments (lower(reference));
CREATE INDEX idx_equipments_dtype ON equipments (dtype);

CREATE TABLE servers
(
    equipment_id     BIGINT PRIMARY KEY REFERENCES equipments (id) ON DELETE CASCADE,
    ip_address       VARCHAR(45) NOT NULL UNIQUE,
    operating_system VARCHAR(80) NOT NULL,
    cpu_cores        INTEGER     NOT NULL CHECK (cpu_cores > 0),
    ram_gb           INTEGER     NOT NULL CHECK (ram_gb > 0),
    model            VARCHAR(80) NOT NULL
);
