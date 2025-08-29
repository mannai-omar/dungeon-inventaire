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
}
