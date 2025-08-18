-- Données de démonstration (profil dev uniquement) : centres de données de Dungeon.
INSERT INTO datacenters (name, address, technical_contact, server_capacity, description, opened_on, latitude, longitude, status)
VALUES ('TT', 'Rue Tunis 2010, Charguia, Tunis', 'noc@tt-datacenter.tn', 1200,
        'Centre de données hébergeant les serveurs applicatifs de Dungeon, avec haute disponibilité et supervision 24/7.',
        DATE '2015-03-12', 36.8402, 10.2108, 'ACTIF'),
       ('DataXion', 'Pôle technologique, Ariana', 'noc@dataxion.tn', 2750,
        'Datacenter certifié Tier III hébergeant les serveurs de production et de sauvegarde de Dungeon.',
        DATE '2017-09-14', 36.8665, 10.1647, 'ACTIF'),
       ('EO', 'Avenue de Carthage, Tunis', 'support@eo-datacenter.tn', 1300,
        'Site secondaire utilisé pour la reprise d''activité et l''hébergement des équipements réseau.',
        DATE '2014-01-04', 36.7990, 10.1800, 'ACTIF');
