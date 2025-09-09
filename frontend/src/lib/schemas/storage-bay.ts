import { z } from "zod";

import type { BayType, OperationalState, RaidLevel, StorageBay } from "@/lib/types/inventory";
import { nullIfEmpty, numeric, optionalDate, requiredNumber, requiredSelect, requiredText, todayIso } from "./helpers";

export const storageBaySchema = z.object({
  reference: requiredText("La référence est obligatoire.", 60),
  brand: requiredText("La marque est obligatoire.", 60),
  purchaseDate: optionalDate,
  state: requiredSelect("L'état est obligatoire."),
  maxDisks: numeric(requiredNumber("La capacité est obligatoire.").int().min(1, "Au moins 1 emplacement.")),
  bayType: requiredSelect("Le type est obligatoire."),
  raidLevel: requiredSelect("Le niveau RAID est obligatoire."),
  technology: requiredText("La technologie est obligatoire.", 60),
  interfaces: requiredText("Les interfaces sont obligatoires.", 120),
});

export type StorageBayFormInput = z.input<typeof storageBaySchema>;
export type StorageBayFormValues = z.output<typeof storageBaySchema>;

export function storageBayDefaults(b?: StorageBay): StorageBayFormInput {
  return {
    reference: b?.reference ?? "",
    brand: b?.brand ?? "",
    purchaseDate: b?.purchaseDate ?? todayIso(),
    state: b?.state ?? "",
    maxDisks: b?.maxDisks ?? "",
    bayType: b?.bayType ?? "SAN",
    raidLevel: b?.raidLevel ?? "RAID_6",
    technology: b?.technology ?? "",
    interfaces: b?.interfaces ?? "",
  };
}

export const toStorageBayRequest = (v: StorageBayFormValues) => ({
  ...v,
  purchaseDate: nullIfEmpty(v.purchaseDate),
  state: v.state as OperationalState,
  bayType: v.bayType as BayType,
  raidLevel: v.raidLevel as RaidLevel,
});
