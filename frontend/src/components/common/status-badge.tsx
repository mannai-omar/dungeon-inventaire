import { Badge } from "@/components/ui/badge";
import { DATACENTER_STATUS_LABELS, STATE_SHORT_LABELS, STATE_VARIANTS } from "@/lib/labels";
import type { DatacenterStatus, OperationalState } from "@/lib/types/inventory";

export function StateBadge({ state }: { state: OperationalState }) {
  return <Badge variant={STATE_VARIANTS[state]}>{STATE_SHORT_LABELS[state]}</Badge>;
}

export function DatacenterStatusBadge({ status }: { status: DatacenterStatus }) {
  return <Badge variant={status === "ACTIF" ? "success" : "neutral"}>{DATACENTER_STATUS_LABELS[status]}</Badge>;
}
