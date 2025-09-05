import type { BadgeVariant } from "@/components/ui/badge";
import type { DatacenterStatus, EquipmentKind, OperationalState } from "@/lib/types/inventory";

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
