import { z } from "zod";

import type { NetworkEquipment, NetworkType, OperationalState } from "@/lib/types/inventory";
import { nullIfEmpty, optionalDate, requiredSelect, requiredText, todayIso } from "./helpers";

export const networkEquipmentSchema = z.object({
  reference: requiredText("La référence est obligatoire.", 60),
  brand: requiredText("La marque est obligatoire.", 60),
  purchaseDate: optionalDate,
  networkType: requiredSelect("Le type est obligatoire."),
  state: requiredSelect("L'état est obligatoire."),
  /** Emplacement optionnel : datacenter › armoire › unité. */
  datacenterId: z.string().default(""),
  rackId: z.string().default(""),
  unitId: z.string().default(""),
});

export type NetworkEquipmentFormInput = z.input<typeof networkEquipmentSchema>;
export type NetworkEquipmentFormValues = z.output<typeof networkEquipmentSchema>;

export function networkEquipmentDefaults(e?: NetworkEquipment): NetworkEquipmentFormInput {
  return {
    reference: e?.reference ?? "",
    brand: e?.brand ?? "",
    purchaseDate: e?.purchaseDate ?? todayIso(),
    networkType: e?.networkType ?? "",
    state: e?.state ?? "EN_ATTENTE_DE_CONFIGURATION",
    datacenterId: e?.location ? String(e.location.datacenterId) : "",
    rackId: e?.location ? String(e.location.rackId) : "",
    unitId: e?.location ? String(e.location.unitId) : "",
  };
}

export const toNetworkEquipmentRequest = (v: NetworkEquipmentFormValues) => ({
  reference: v.reference,
  brand: v.brand,
  purchaseDate: nullIfEmpty(v.purchaseDate),
  networkType: v.networkType as NetworkType,
  state: v.state as OperationalState,
  unitId: v.unitId ? Number(v.unitId) : null,
});
