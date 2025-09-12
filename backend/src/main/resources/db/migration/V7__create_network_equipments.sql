-- Équipements réseau : switch, routeur, modem, point d'accès WiFi.
CREATE TABLE network_equipments
(
    equipment_id BIGINT PRIMARY KEY REFERENCES equipments (id) ON DELETE CASCADE,
    network_type VARCHAR(20) NOT NULL
);
