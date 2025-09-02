import { z } from "zod";

import type { RackUnit } from "@/lib/types/inventory";
import { requiredSelect, requiredText, todayIso } from "./helpers";

export const unitSchema = z.object({
  position: requiredSelect("La position est obligatoire."),
  description: requiredText("La description est obligatoire."),
  installedOn: z.string().min(1, "La date d'installation est obligatoire."),
});

export type UnitFormInput = z.input<typeof unitSchema>;
export type UnitFormValues = z.output<typeof unitSchema>;

export function unitDefaults(unit?: RackUnit, position?: number | null): UnitFormInput {
  return {
    position: String(unit?.position ?? position ?? ""),
    description: unit?.description ?? "",
    installedOn: unit?.installedOn ?? todayIso(),
  };
}

export const toUnitRequest = (v: UnitFormValues) => ({ ...v, position: Number(v.position) });
