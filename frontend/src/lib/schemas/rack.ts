import { z } from "zod";

import type { OperationalState, Rack } from "@/lib/types/inventory";
import { numeric, requiredNumber, requiredSelect, requiredText } from "./helpers";

export const rackSchema = z.object({
  datacenterId: requiredSelect("Le centre de données est obligatoire."),
  reference: requiredText("La référence est obligatoire.", 50).regex(/^[A-Za-z0-9-]+$/, "Lettres, chiffres et tirets uniquement."),
  maxTemperature: numeric(requiredNumber("La température est obligatoire.").min(0, "Entre 0 et 60 °C.").max(60, "Entre 0 et 60 °C.")),
  state: requiredSelect("L'état est obligatoire."),
});

export type RackFormInput = z.input<typeof rackSchema>;
export type RackFormValues = z.output<typeof rackSchema>;

export function rackDefaults(rack?: Rack, datacenterId?: number, suggestedReference = ""): RackFormInput {
  return {
    datacenterId: String(rack?.datacenterId ?? datacenterId ?? ""),
    reference: rack?.reference ?? suggestedReference,
    maxTemperature: rack?.maxTemperature ?? "",
    state: rack?.state ?? "",
  };
}

export function toRackRequest(v: RackFormValues) {
  return { ...v, datacenterId: Number(v.datacenterId), state: v.state as OperationalState };
}

/** Prochaine référence libre : ARM-<plus grand numéro + 1>. */
export function nextRackReference(racks: Rack[]): string {
  const max = Math.max(0, ...racks.map((r) => Number(r.reference.split("-")[1]) || 0));
  return `ARM-${String(max + 1).padStart(2, "0")}`;
}
