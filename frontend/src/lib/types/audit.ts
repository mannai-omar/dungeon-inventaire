export type AuditAction = "CREATE" | "UPDATE" | "DELETE" | "READ";

export type AuditModule =
  | "AUTHENTIFICATION"
  | "DATACENTERS"
  | "ARMOIRES"
  | "UNITES"
  | "EQUIPEMENTS"
  | "BAIES_DE_STOCKAGE"
  | "DISQUES";

export interface AuditLog {
  id: number;
  occurredAt: string;
  actorName: string;
  action: AuditAction;
  module: AuditModule;
  resourceId?: number;
  targetLabel: string;
  endpoint?: string;
  success: boolean;
}

export interface Page<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface AuditSummary {
  total: number;
  today: number;
  createdToday: number;
  updatedToday: number;
  deletedToday: number;
}

export interface AuditFacets {
  actors: string[];
  modules: AuditModule[];
}

/** Filtres du journal, portés par l'URL (?actor=…&action=…). */
export interface AuditFilters {
  actor?: string;
  action?: string;
  module?: string;
  from?: string;
  to?: string;
  q?: string;
  page?: string;
}
