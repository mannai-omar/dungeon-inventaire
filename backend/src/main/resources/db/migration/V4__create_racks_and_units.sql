-- Armoires 19" (42 unités) et unités (U) qu'elles contiennent.
CREATE TABLE racks
(
    id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    reference       VARCHAR(50)      NOT NULL,
    datacenter_id   BIGINT           NOT NULL REFERENCES datacenters (id),
    capacity_units  INTEGER          NOT NULL DEFAULT 42 CHECK (capacity_units > 0),
    max_temperature DOUBLE PRECISION NOT NULL,
    state           VARCHAR(40)      NOT NULL,
    created_at      TIMESTAMPTZ      NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ      NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX uq_racks_reference ON racks (lower(reference));
CREATE INDEX idx_racks_datacenter ON racks (datacenter_id);

CREATE TABLE rack_units
(
    id           BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    rack_id      BIGINT       NOT NULL REFERENCES racks (id) ON DELETE CASCADE,
    position     INTEGER      NOT NULL CHECK (position BETWEEN 1 AND 42),
    description  VARCHAR(255) NOT NULL,
    installed_on DATE         NOT NULL,
    created_at   TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at   TIMESTAMPTZ  NOT NULL DEFAULT now(),
    -- Une position est unique dans une armoire.
    CONSTRAINT uq_rack_units_position UNIQUE (rack_id, position)
);
