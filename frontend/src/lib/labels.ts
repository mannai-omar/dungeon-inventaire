import type { BadgeVariant } from "@/components/ui/badge";
import type { AuditAction, AuditModule } from "@/lib/types/audit";
import type { BayType, DatacenterStatus, DiskType, EquipmentKind, NetworkType, OperationalState, RaidLevel } from "@/lib/types/inventory";

/** Libellés français des états opérationnels. */
export const STATE_LABELS: Record<OperationalState, string> = {
  EN_SERVICE: "En service",
  EN_MAINTENANCE: "En maintenance",
  EN_PANNE: "En panne",
  HORS_SERVICE: "Hors service",
  EN_ATTENTE_DE_CONFIGURATION: "Attente configuration",
  EN_ATTENTE_DE_TESTS: "Attente tests",
};

/** Libellés courts pour les pastilles. */
export const STATE_SHORT_LABELS: Record<OperationalState, string> = {
  ...STATE_LABELS,
  EN_ATTENTE_DE_CONFIGURATION: "Attente config.",
};

export const STATE_VARIANTS: Record<OperationalState, BadgeVariant> = {
  EN_SERVICE: "success",
  EN_MAINTENANCE: "warning",
  EN_PANNE: "danger",
  HORS_SERVICE: "danger",
  EN_ATTENTE_DE_CONFIGURATION: "pending",
  EN_ATTENTE_DE_TESTS: "pending",
};

export const ALL_STATES = Object.keys(STATE_LABELS) as OperationalState[];

export const DATACENTER_STATUS_LABELS: Record<DatacenterStatus, string> = {
  ACTIF: "Actif",
  INACTIF: "Inactif",
};

/** États proposés pour une armoire. */
export const RACK_STATES: OperationalState[] = ["EN_SERVICE", "EN_MAINTENANCE", "HORS_SERVICE"];

export const EQUIPMENT_KIND_LABELS: Record<EquipmentKind, string> = {
  SERVER: "Serveur",
  STORAGE_BAY: "Baie de stockage",
  NETWORK: "Équipement réseau",
};

export const RAID_LEVELS: RaidLevel[] = ["RAID_0", "RAID_1", "RAID_5", "RAID_6", "RAID_10"];
export const raidLabel = (level: RaidLevel) => level.replace("_", " ");

export const BAY_TYPES: BayType[] = ["SAN", "NAS", "DAS"];

export const DISK_TYPES: DiskType[] = ["SSD", "HDD", "HYBRIDE"];
export const DISK_TYPE_LABELS: Record<DiskType, string> = { SSD: "SSD", HDD: "HDD", HYBRIDE: "Hybride" };

export const NETWORK_TYPE_LABELS: Record<NetworkType, string> = {
  POINT_ACCES_WIFI: "Point d'accès WiFi",
  ROUTEUR: "Routeur",
  SWITCH: "Switch",
  MODEM: "Modem",
};
export const NETWORK_TYPES = Object.keys(NETWORK_TYPE_LABELS) as NetworkType[];

/** Libellé du type d'un équipement installé (type réseau précis le cas échéant). */
export function equipmentKindLabel(e: { kind: EquipmentKind; networkType?: NetworkType | null }): string {
  return e.kind === "NETWORK" && e.networkType ? NETWORK_TYPE_LABELS[e.networkType] : EQUIPMENT_KIND_LABELS[e.kind];
}

export const AUDIT_ACTIONS: AuditAction[] = ["CREATE", "UPDATE", "DELETE", "READ"];

export const AUDIT_ACTION_VARIANTS: Record<AuditAction, BadgeVariant> = {
  CREATE: "success",
  UPDATE: "info",
  DELETE: "danger",
  READ: "neutral",
};

export const AUDIT_MODULE_LABELS: Record<AuditModule, string> = {
  AUTHENTIFICATION: "Authentification",
  DATACENTERS: "Centres de données",
  ARMOIRES: "Armoires",
  UNITES: "Unités",
  EQUIPEMENTS: "Équipements",
  BAIES_DE_STOCKAGE: "Baies de stockage",
  DISQUES: "Disques",
};
