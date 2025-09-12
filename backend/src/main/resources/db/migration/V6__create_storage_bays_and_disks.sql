-- Baies de stockage (spécialisation d'équipement) et disques.
CREATE TABLE storage_bays
(
    equipment_id BIGINT PRIMARY KEY REFERENCES equipments (id) ON DELETE CASCADE,
    bay_type     VARCHAR(8)   NOT NULL,
    max_disks    INTEGER      NOT NULL CHECK (max_disks > 0),
    technology   VARCHAR(60)  NOT NULL,
    interfaces   VARCHAR(120) NOT NULL,
    raid_level   VARCHAR(10)  NOT NULL
);

CREATE TABLE disks
(
    id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    reference       VARCHAR(60) NOT NULL,
    disk_type       VARCHAR(10) NOT NULL,
    capacity_gb     INTEGER     NOT NULL CHECK (capacity_gb > 0),
    speed_mbps      INTEGER     NOT NULL CHECK (speed_mbps > 0),
    state           VARCHAR(40) NOT NULL,
    health          INTEGER     NOT NULL DEFAULT 100 CHECK (health BETWEEN 0 AND 100),
    utilization     INTEGER     NOT NULL DEFAULT 0 CHECK (utilization BETWEEN 0 AND 100),
    -- La suppression d'une baie dissocie ses disques.
    storage_bay_id  BIGINT REFERENCES storage_bays (equipment_id) ON DELETE SET NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX uq_disks_reference ON disks (lower(reference));
CREATE INDEX idx_disks_storage_bay ON disks (storage_bay_id);
