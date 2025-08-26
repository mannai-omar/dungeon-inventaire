-- Données de démonstration (profil dev uniquement) : armoires et unités occupées.
INSERT INTO racks (reference, datacenter_id, max_temperature, state)
SELECT r.reference, d.id, r.temp, r.state
FROM (VALUES ('ARM-12', 'DataXion', 22, 'EN_SERVICE'),
             ('ARM-14', 'DataXion', 24, 'EN_MAINTENANCE'),
             ('ARM-17', 'TT', 21, 'EN_SERVICE'),
             ('ARM-19', 'TT', 23, 'EN_SERVICE'),
             ('ARM-08', 'TT', 22, 'EN_SERVICE'),
             ('ARM-02', 'EO', 22, 'EN_SERVICE'),
             ('ARM-05', 'EO', 25, 'HORS_SERVICE')) AS r(reference, dc, temp, state)
         JOIN datacenters d ON d.name = r.dc;

-- Positions occupées par armoire ; la description est choisie de façon déterministe.
WITH layout(reference, positions) AS (
    VALUES ('ARM-12', ARRAY [1,2,3,4,10,11,12,13,14,15,16,17,21,22,23,30,31,32,33,34,35]),
           ('ARM-14', ARRAY [1,2,3,18,19,20,21,22,26,27,36,37,38,39,40,41]),
           ('ARM-17', ARRAY(SELECT generate_series(1, 20)) || ARRAY(SELECT generate_series(22, 41))),
           ('ARM-02', ARRAY(SELECT generate_series(5, 22)) || ARRAY(SELECT generate_series(25, 42))),
           ('ARM-08', ARRAY(SELECT generate_series(1, 14)) || ARRAY(SELECT generate_series(20, 32))))
INSERT INTO rack_units (rack_id, position, description, installed_on)
SELECT r.id,
       p.pos,
       (ARRAY ['Serveur applicatif', 'Serveur web', 'Serveur de base de données', 'Switch d''accès',
               'Serveur de sauvegarde', 'Baie de stockage', 'Routeur', 'Serveur de production'])[((p.pos + p.ord - 1) % 8) + 1],
       DATE '2025-04-06' + ((p.ord - 1) % 20)::int
FROM layout l
         JOIN racks r ON r.reference = l.reference
         CROSS JOIN LATERAL unnest(l.positions) WITH ORDINALITY AS p(pos, ord);

UPDATE rack_units u SET description = v.description
FROM (VALUES ('ARM-12', 3, 'Serveur web'),
             ('ARM-12', 10, 'Baie de stockage'),
             ('ARM-12', 12, 'Serveur de production'),
             ('ARM-12', 21, 'Switch cœur de réseau'),
             ('ARM-12', 30, 'Serveur applicatif')) AS v(reference, position, description)
         JOIN racks r ON r.reference = v.reference
WHERE u.rack_id = r.id AND u.position = v.position;
