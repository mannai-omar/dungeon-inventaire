"use client";

import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { MapPin } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";

import { FormDialog } from "@/components/common/form-dialog";
import { SelectField } from "@/components/form/fields";
import { useApiMutation } from "@/hooks/use-api-mutation";
import { api } from "@/lib/api/client";
import { requiredSelect } from "@/lib/schemas/helpers";
import type { Datacenter, EquipmentLocation, Rack, RackUnit } from "@/lib/types/inventory";

const assignSchema = z.object({
  datacenterId: requiredSelect("Le centre de données est obligatoire."),
  rackId: requiredSelect("L'armoire est obligatoire."),
  unitId: requiredSelect("L'unité est obligatoire."),
});
type AssignInput = z.input<typeof assignSchema>;
type AssignValues = z.output<typeof assignSchema>;

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  equipmentId: number;
  /** Ex. « serveur SRV-41 ». */
  label: string;
  specs: string;
  datacenters: Pick<Datacenter, "id" | "name">[];
  racks: Pick<Rack, "id" | "reference" | "datacenterId">[];
}

/**
 * Affectation d'un équipement : datacenter, puis armoire, puis unité.
 * Seules les unités sans équipement sont proposées.
 */
export function AssignDialog({ open, onOpenChange, equipmentId, label, specs, datacenters, racks }: Props) {
  const mutate = useApiMutation();
  const form = useForm<AssignInput, unknown, AssignValues>({
    resolver: zodResolver(assignSchema),
    defaultValues: { datacenterId: "", rackId: "", unitId: "" },
  });
  const [datacenterId, rackId] = useWatch({ control: form.control, name: ["datacenterId", "rackId"] });
  const [freeUnits, setFreeUnits] = useState<Record<number, RackUnit[]>>({});

  useEffect(() => {
    if (open) {
      form.reset({ datacenterId: "", rackId: "", unitId: "" });
      setFreeUnits({});
    }
  }, [open, form]);

  const dcRacks = racks.filter((r) => String(r.datacenterId) === datacenterId);

  // Charge les unités libres des armoires du datacenter choisi (pour afficher leur disponibilité).
  useEffect(() => {
    if (!datacenterId) return;
    let cancelled = false;
    Promise.all(dcRacks.map((r) => api.get<RackUnit[]>(`/racks/${r.id}/units?available=true`).then((u) => [r.id, u] as const)))
      .then((entries) => !cancelled && setFreeUnits(Object.fromEntries(entries)))
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [datacenterId]);

  async function onSubmit(values: AssignValues) {
    const result = await mutate(
      () => api.put<EquipmentLocation>(`/equipments/${equipmentId}/unit`, { unitId: Number(values.unitId) }),
      { success: `${label} affecté`, form },
    );
    if (result.ok) onOpenChange(false);
  }

  const units = rackId ? freeUnits[Number(rackId)] ?? [] : [];
  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      form={form}
      onSubmit={onSubmit}
      icon={MapPin}
      title={`Affecter le ${label}`}
      description="Sélectionnez l'emplacement de l'équipement."
      submitLabel="Affecter"
      className="max-w-[470px]"
      footerNote={
        <div className="mt-3.5 rounded-[10px] border bg-stone-50 px-3.5 py-3">
          <b>Spécifications</b>
          <div className="mt-1.5 text-muted-foreground">{specs}</div>
        </div>
      }
    >
      <SelectField
        control={form.control}
        name="datacenterId"
        label="Centre de données"
        required
        options={datacenters.map((d) => ({ value: String(d.id), label: d.name }))}
        onValueChange={() => {
          form.setValue("rackId", "");
          form.setValue("unitId", "");
        }}
      />
      <SelectField
        control={form.control}
        name="rackId"
        label="Armoire"
        required
        placeholder="Choisir une armoire"
        disabled={!datacenterId}
        options={dcRacks.map((r) => ({
          value: String(r.id),
          label: freeUnits[r.id] ? `${r.reference} · ${freeUnits[r.id]!.length} unité(s) disponible(s)` : r.reference,
        }))}
        onValueChange={() => form.setValue("unitId", "")}
      />
      <SelectField
        control={form.control}
        name="unitId"
        label="Unité"
        required
        placeholder="Sélectionner une unité"
        disabled={!rackId}
        options={[...units].sort((a, b) => a.position - b.position).map((u) => ({ value: String(u.id), label: `${u.reference} · ${u.description}` }))}
      />
    </FormDialog>
  );
}
