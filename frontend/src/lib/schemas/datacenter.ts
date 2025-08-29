import { z } from "zod";

import type { Datacenter } from "@/lib/types/inventory";
import { notInFuture, nullIfEmpty, numeric, optionalDate, optionalText, requiredNumber, requiredText } from "./helpers";

/** Validation du formulaire de datacenter (miroir des contraintes du backend). */
export const datacenterSchema = z.object({
  name: requiredText("Le nom est obligatoire.", 100),
  address: requiredText("L'adresse est obligatoire."),
  technicalContact: z.string().trim().email("Adresse e-mail invalide.").or(z.literal("")).optional().default(""),
  serverCapacity: numeric(requiredNumber("La capacité est obligatoire.").int("Nombre entier attendu.").positive("La capacité doit être positive.")),
  description: optionalText(2000),
  openedOn: optionalDate.refine(notInFuture, "La date ne peut pas être dans le futur."),
  latitude: numeric(requiredNumber("La latitude est obligatoire.").min(-90, "Entre -90 et 90.").max(90, "Entre -90 et 90.")),
  longitude: numeric(requiredNumber("La longitude est obligatoire.").min(-180, "Entre -180 et 180.").max(180, "Entre -180 et 180.")),
});

export type DatacenterFormInput = z.input<typeof datacenterSchema>;
export type DatacenterFormValues = z.output<typeof datacenterSchema>;

export function datacenterDefaults(d?: Datacenter): DatacenterFormInput {
  return {
    name: d?.name ?? "",
    address: d?.address ?? "",
    technicalContact: d?.technicalContact ?? "",
    serverCapacity: d?.serverCapacity ?? "",
    description: d?.description ?? "",
    openedOn: d?.openedOn ?? new Date().toISOString().slice(0, 10),
    latitude: d?.latitude ?? "",
    longitude: d?.longitude ?? "",
  };
}

export function toDatacenterRequest(v: DatacenterFormValues) {
  return {
    ...v,
    technicalContact: nullIfEmpty(v.technicalContact),
    description: nullIfEmpty(v.description),
    openedOn: nullIfEmpty(v.openedOn),
  };
}
