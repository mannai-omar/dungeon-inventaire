-- Données de démonstration (profil dev uniquement) : équipements réseau.
INSERT INTO equipments (dtype, reference, brand, state, purchase_date, unit_id, assigned_at)
SELECT 'NETWORK', n.reference, n.brand, n.state, n.purchase_date,
       (SELECT u.id FROM rack_units u JOIN racks r ON r.id = u.rack_id WHERE r.reference = n.rack AND u.position = n.pos),
       CASE WHEN n.rack IS NULL THEN NULL ELSE TIMESTAMPTZ '2025-05-12 10:00+01' END
FROM (VALUES ('AP-50', 'Cisco', 'EN_SERVICE', DATE '2025-05-12', 'ARM-12', 33),
             ('RT-30', 'Fortinet', 'EN_ATTENTE_DE_CONFIGURATION', DATE '2025-05-12', 'ARM-14', 1),
             ('SW-90', 'Cisco', 'EN_SERVICE', DATE '2025-05-12', 'ARM-12', 21),
             ('AP-459', 'Ubiquiti', 'EN_SERVICE', DATE '2025-07-03', NULL, NULL),
             ('MD-12', 'Huawei', 'EN_PANNE', DATE '2025-03-20', 'ARM-17', 2),
             ('SW-48', 'Juniper', 'EN_MAINTENANCE', DATE '2025-02-08', 'ARM-02', 18))
         AS n(reference, brand, state, purchase_date, rack, pos);

INSERT INTO network_equipments (equipment_id, network_type)
SELECT e.id, n.network_type
FROM (VALUES ('AP-50', 'POINT_ACCES_WIFI'),
             ('RT-30', 'ROUTEUR'),
             ('SW-90', 'SWITCH'),
             ('AP-459', 'POINT_ACCES_WIFI'),
             ('MD-12', 'MODEM'),
             ('SW-48', 'SWITCH')) AS n(reference, network_type)
         JOIN equipments e ON e.reference = n.reference;
