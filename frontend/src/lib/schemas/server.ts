import { z } from "zod";

import type { OperationalState, Server } from "@/lib/types/inventory";
import { nullIfEmpty, numeric, optionalDate, requiredNumber, requiredSelect, requiredText, todayIso } from "./helpers";

const IPV4 = /^((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)$/;

export const serverSchema = z.object({
  name: requiredText("Le nom est obligatoire.", 60),
  ipAddress: requiredText("L'adresse IP est obligatoire.").regex(IPV4, "Adresse IP invalide."),
  operatingSystem: requiredText("Le système est obligatoire.", 80),
  cpuCores: numeric(requiredNumber("Le nombre de cœurs est obligatoire.").int().min(1, "Au moins 1 cœur.")),
  ramGb: numeric(requiredNumber("La RAM est obligatoire.").int().min(1, "Au moins 1 Go.")),
  state: requiredSelect("L'état est obligatoire."),
  brand: requiredText("La marque est obligatoire.", 60),
  model: requiredText("La référence constructeur est obligatoire.", 80),
  purchaseDate: optionalDate,
});

export type ServerFormInput = z.input<typeof serverSchema>;
export type ServerFormValues = z.output<typeof serverSchema>;

export function serverDefaults(s?: Server): ServerFormInput {
  return {
    name: s?.name ?? "",
    ipAddress: s?.ipAddress ?? "",
    operatingSystem: s?.operatingSystem ?? "",
    cpuCores: s?.cpuCores ?? "",
    ramGb: s?.ramGb ?? "",
    state: s?.state ?? "EN_ATTENTE_DE_CONFIGURATION",
    brand: s?.brand ?? "",
    model: s?.model ?? "",
    purchaseDate: s?.purchaseDate ?? todayIso(),
  };
}

export const toServerRequest = (v: ServerFormValues) => ({
  ...v,
  state: v.state as OperationalState,
  purchaseDate: nullIfEmpty(v.purchaseDate),
});
