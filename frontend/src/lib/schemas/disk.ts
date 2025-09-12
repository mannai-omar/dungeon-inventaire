import { z } from "zod";

import type { Disk, DiskType, OperationalState } from "@/lib/types/inventory";
import { numeric, requiredNumber, requiredSelect, requiredText } from "./helpers";

/** Valeur de la liste « Baie de stockage » signifiant « aucune » (Radix Select n'accepte pas la chaîne vide). */
export const NO_BAY = "none";

export const diskSchema = z.object({
  reference: requiredText("La référence est obligatoire.", 60),
  diskType: requiredSelect("Le type est obligatoire."),
  capacityGb: numeric(requiredNumber("La capacité est obligatoire.").int().min(1, "Capacité invalide.")),
  speedMbps: numeric(requiredNumber("La vitesse est obligatoire.").int().min(1, "Vitesse invalide.")),
  state: requiredSelect("L'état est obligatoire."),
  health: numeric(requiredNumber("La santé est obligatoire.").int().min(0, "Entre 0 et 100.").max(100, "Entre 0 et 100.")),
  storageBayId: z.string().default(NO_BAY),
});

export type DiskFormInput = z.input<typeof diskSchema>;
export type DiskFormValues = z.output<typeof diskSchema>;

export function diskDefaults(d?: Disk): DiskFormInput {
  return {
    reference: d?.reference ?? "",
    diskType: d?.diskType ?? "SSD",
    capacityGb: d?.capacityGb ?? "",
    speedMbps: d?.speedMbps ?? "",
    state: d?.state ?? "EN_SERVICE",
    health: d?.health ?? 100,
    storageBayId: d?.storageBayId ? String(d.storageBayId) : NO_BAY,
  };
}

export const toDiskRequest = (v: DiskFormValues, utilization = 0) => ({
  ...v,
  diskType: v.diskType as DiskType,
  state: v.state as OperationalState,
  utilization,
  storageBayId: v.storageBayId === NO_BAY ? null : Number(v.storageBayId),
});
