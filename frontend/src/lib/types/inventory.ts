/** Types des ressources renvoyées par l'API (miroir des DTO Spring Boot). */

export type OperationalState =
  | "EN_SERVICE"
  | "EN_MAINTENANCE"
  | "EN_PANNE"
  | "HORS_SERVICE"
  | "EN_ATTENTE_DE_CONFIGURATION"
  | "EN_ATTENTE_DE_TESTS";

export type DatacenterStatus = "ACTIF" | "INACTIF";

export interface Datacenter {
  id: number;
  name: string;
  address: string;
  technicalContact?: string;
  serverCapacity: number;
  description?: string;
  openedOn?: string;
  latitude: number;
  longitude: number;
  status: DatacenterStatus;
  rackCount: number;
  createdAt: string;
}

export interface Rack {
  id: number;
  reference: string;
  datacenterId: number;
  datacenterName: string;
  capacityUnits: number;
  maxTemperature: number;
  state: OperationalState;
  usedUnits: number;
}

export interface RackStats {
  totalRacks: number;
  usedUnits: number;
  freeUnits: number;
  occupancyRate: number;
}

export interface RackUnit {
  id: number;
  rackId: number;
  position: number;
  reference: string;
  description: string;
  installedOn: string;
  /** Équipement installé dans l'unité, le cas échéant. */
  equipment?: EquipmentSummary | null;
}

export type EquipmentKind = "SERVER" | "STORAGE_BAY" | "NETWORK";

/** Résumé de l'équipement installé dans une unité. */
export interface EquipmentSummary {
  id: number;
  kind: EquipmentKind;
  reference: string;
  state: OperationalState;
  brand: string;
  specs?: string;
}

/** Emplacement physique d'un équipement : datacenter › armoire › unité. */
export interface EquipmentLocation {
  datacenterId: number;
  datacenterName: string;
  rackId: number;
  rackReference: string;
  unitId: number;
  unitPosition: number;
  unitReference: string;
}

export interface Server {
  id: number;
  name: string;
  ipAddress: string;
  operatingSystem: string;
  cpuCores: number;
  ramGb: number;
  state: OperationalState;
  brand: string;
  model: string;
  purchaseDate?: string;
  warrantyEndDate?: string;
  attached: boolean;
  assignedAt?: string;
  location?: EquipmentLocation;
}
