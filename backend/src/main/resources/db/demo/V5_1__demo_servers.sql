-- Données de démonstration (profil dev uniquement) : serveurs, dont quatre installés dans des unités.
CREATE FUNCTION pg_temp.unit_of(rack_ref TEXT, pos INTEGER) RETURNS BIGINT AS
$$
SELECT u.id FROM rack_units u JOIN racks r ON r.id = u.rack_id WHERE r.reference = rack_ref AND u.position = pos
$$ LANGUAGE sql;

INSERT INTO equipments (dtype, reference, brand, state, purchase_date, unit_id, assigned_at)
VALUES ('SERVER', 'SRV-03', 'Dell', 'EN_SERVICE', DATE '2025-02-10', pg_temp.unit_of('ARM-12', 3), TIMESTAMPTZ '2025-04-06 10:00+01'),
       ('SERVER', 'SRV-12', 'Dell', 'EN_SERVICE', DATE '2025-02-10', pg_temp.unit_of('ARM-12', 12), TIMESTAMPTZ '2025-04-06 10:30+01'),
       ('SERVER', 'SRV-21', 'HPE', 'EN_MAINTENANCE', DATE '2024-11-02', pg_temp.unit_of('ARM-14', 21), TIMESTAMPTZ '2025-05-02 09:15+01'),
       ('SERVER', 'SRV-30', 'Lenovo', 'EN_SERVICE', DATE '2025-01-22', pg_temp.unit_of('ARM-02', 30), TIMESTAMPTZ '2025-06-01 14:00+01'),
       ('SERVER', 'SRV-41', 'Dell', 'EN_ATTENTE_DE_CONFIGURATION', DATE '2025-07-03', NULL, NULL),
       ('SERVER', 'SRV-44', 'HPE', 'EN_PANNE', DATE '2025-07-01', NULL, NULL);

INSERT INTO servers (equipment_id, ip_address, operating_system, cpu_cores, ram_gb, model)
SELECT e.id, s.ip, s.os, s.cpu, s.ram, s.model
FROM (VALUES ('SRV-03', '192.168.10.3', 'Ubuntu 22.04', 16, 64, 'PowerEdge R740'),
             ('SRV-12', '192.168.10.12', 'Ubuntu 22.04', 16, 64, 'PowerEdge R740'),
             ('SRV-21', '192.168.10.21', 'Debian 12', 8, 32, 'ProLiant DL360'),
             ('SRV-30', '192.168.10.30', 'RHEL 9', 32, 128, 'ThinkSystem SR650'),
             ('SRV-41', '192.168.20.41', 'Windows Server 2022', 12, 48, 'PowerEdge R650'),
             ('SRV-44', '192.168.20.44', 'Ubuntu 24.04', 24, 96, 'ProLiant DL380')) AS s(reference, ip, os, cpu, ram, model)
         JOIN equipments e ON e.reference = s.reference;
