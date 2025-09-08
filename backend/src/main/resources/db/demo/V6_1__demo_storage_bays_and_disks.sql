-- Données de démonstration (profil dev uniquement) : baies de stockage et disques.
INSERT INTO equipments (dtype, reference, brand, state, purchase_date, unit_id, assigned_at)
VALUES ('STORAGE_BAY', 'BAIE-1208', 'NetApp', 'EN_SERVICE', DATE '2025-04-07',
        (SELECT u.id FROM rack_units u JOIN racks r ON r.id = u.rack_id WHERE r.reference = 'ARM-12' AND u.position = 10),
        TIMESTAMPTZ '2025-04-08 11:00+01'),
       ('STORAGE_BAY', 'BAIE-5300', 'Dell EMC', 'EN_SERVICE', DATE '2025-06-11', NULL, NULL),
       ('STORAGE_BAY', 'BAIE-44', 'HPE', 'EN_ATTENTE_DE_TESTS', DATE '2025-08-01', NULL, NULL),
       ('STORAGE_BAY', 'BAIE-90', 'Synology', 'EN_MAINTENANCE', DATE '2024-12-02', NULL, NULL);

INSERT INTO storage_bays (equipment_id, bay_type, max_disks, technology, interfaces, raid_level)
SELECT e.id, b.bay_type, b.max_disks, b.technology, b.interfaces, b.raid
FROM (VALUES ('BAIE-1208', 'SAN', 24, 'Hybride', 'SAS / iSCSI', 'RAID_6'),
             ('BAIE-5300', 'SAN', 12, 'Flash', 'Fibre Channel', 'RAID_10'),
             ('BAIE-44', 'SAN', 8, 'HDD', 'iSCSI', 'RAID_5'),
             ('BAIE-90', 'NAS', 16, 'Hybride', 'NFS / SMB', 'RAID_6')) AS b(reference, bay_type, max_disks, technology, interfaces, raid)
         JOIN equipments e ON e.reference = b.reference;

INSERT INTO disks (reference, disk_type, capacity_gb, speed_mbps, state, health, utilization, storage_bay_id)
SELECT d.reference, d.disk_type, d.capacity_gb, d.speed, d.state, d.health, d.utilization, e.id
FROM (VALUES ('DSK-001', 'SSD', 1920, 7000, 'EN_SERVICE', 98, 62, 'BAIE-1208'),
             ('DSK-002', 'SSD', 1920, 7000, 'EN_SERVICE', 96, 58, 'BAIE-1208'),
             ('DSK-014', 'HDD', 8000, 250, 'EN_SERVICE', 88, 71, 'BAIE-5300'),
             ('DSK-015', 'HDD', 8000, 250, 'EN_PANNE', 41, 90, 'BAIE-5300'),
             ('DSK-022', 'HYBRIDE', 4000, 550, 'EN_ATTENTE_DE_CONFIGURATION', 100, 0, NULL),
             ('DSK-031', 'SSD', 3840, 6500, 'EN_SERVICE', 93, 35, 'BAIE-90'))
         AS d(reference, disk_type, capacity_gb, speed, state, health, utilization, bay)
         LEFT JOIN equipments e ON e.reference = d.bay;
