-- Données de démonstration (profil dev uniquement) : comptes de démonstration et historique d'audit.
-- Les identifiants correspondent aux comptes du mode de connexion « dev » du frontend.
INSERT INTO admins (auth_provider_id, full_name, email, provider)
VALUES ('dev|mannai.omar', 'Mannai Omar', 'mannai.omar@dungeon.tn', 'Dev'),
       ('dev|jlassi.amine', 'Mohamed Amine Jlassi', 'amine.jlassi@dungeon.tn', 'Dev')
ON CONFLICT (auth_provider_id) DO NOTHING;

-- Historique relatif à la date d'exécution de la migration (hier et aujourd'hui).
INSERT INTO audit_logs (occurred_at, admin_id, actor_name, action, module, target_label, endpoint)
SELECT date_trunc('day', now()) + l.day_offset * INTERVAL '1 day' + l.at::interval,
       a.id, a.full_name, l.action, l.module, l.target, l.endpoint
FROM (VALUES (-1, TIME '11:17', 'dev|mannai.omar', 'READ', 'AUTHENTIFICATION', 'Connexion SSO (Dev)', 'POST /api/auth/sessions'),
             (-1, TIME '15:02', 'dev|jlassi.amine', 'UPDATE', 'EQUIPEMENTS', 'SW-48', 'PUT /api/network-equipments/6'),
             (-1, TIME '16:30', 'dev|mannai.omar', 'CREATE', 'BAIES_DE_STOCKAGE', 'BAIE-90', 'POST /api/storage-bays'),
             (-1, TIME '17:45', 'dev|mannai.omar', 'DELETE', 'UNITES', 'U006 · ARM-02', 'DELETE /api/units/6'),
             (0, TIME '08:12', 'dev|jlassi.amine', 'CREATE', 'DATACENTERS', 'EO', 'POST /api/datacenters'),
             (0, TIME '08:58', 'dev|mannai.omar', 'UPDATE', 'ARMOIRES', 'ARM-14', 'PUT /api/racks/14'),
             (0, TIME '09:21', 'dev|jlassi.amine', 'DELETE', 'DISQUES', 'DSK-019', 'DELETE /api/disks/19'))
         AS l(day_offset, at, sub, action, module, target, endpoint)
         JOIN admins a ON a.auth_provider_id = l.sub;
