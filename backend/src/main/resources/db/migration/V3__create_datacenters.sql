-- Centres de données hébergeant les armoires.
CREATE TABLE datacenters
(
    id                BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name              VARCHAR(100)  NOT NULL,
    address           VARCHAR(255)  NOT NULL,
    technical_contact VARCHAR(255),
    server_capacity   INTEGER       NOT NULL CHECK (server_capacity > 0),
    description       VARCHAR(2000),
    opened_on         DATE,
    latitude          DOUBLE PRECISION NOT NULL CHECK (latitude BETWEEN -90 AND 90),
    longitude         DOUBLE PRECISION NOT NULL CHECK (longitude BETWEEN -180 AND 180),
    status            VARCHAR(16)   NOT NULL DEFAULT 'ACTIF',
    created_at        TIMESTAMPTZ   NOT NULL DEFAULT now(),
    updated_at        TIMESTAMPTZ   NOT NULL DEFAULT now()
);

-- Unicité du nom, insensible à la casse.
CREATE UNIQUE INDEX uq_datacenters_name ON datacenters (lower(name));
