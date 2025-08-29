"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Server } from "lucide-react";
import { useForm } from "react-hook-form";

import { FormDialog } from "@/components/common/form-dialog";
import { SelectField, TextField } from "@/components/form/fields";
import { FormItem, FormLabel } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useApiMutation } from "@/hooks/use-api-mutation";
import { api } from "@/lib/api/client";
import { RACK_STATES, STATE_LABELS } from "@/lib/labels";
import { rackDefaults, rackSchema, toRackRequest, type RackFormInput, type RackFormValues } from "@/lib/schemas/rack";
import type { Datacenter, Rack } from "@/lib/types/inventory";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  datacenters: Pick<Datacenter, "id" | "name">[];
  rack?: Rack;
  /** Centre de données présélectionné (ajout depuis la fiche d'un datacenter). */
  datacenterId?: number;
  suggestedReference?: string;
}

export function RackFormDialog({ open, onOpenChange, datacenters, rack, datacenterId, suggestedReference }: Props) {
  const mutate = useApiMutation();
  const form = useForm<RackFormInput, unknown, RackFormValues>({
    resolver: zodResolver(rackSchema),
    defaultValues: rackDefaults(rack, datacenterId, suggestedReference),
  });

  useEffect(() => {
    if (open) form.reset(rackDefaults(rack, datacenterId, suggestedReference));
  }, [open, rack, datacenterId, suggestedReference, form]);

  async function onSubmit(values: RackFormValues) {
    const body = toRackRequest(values);
    const result = rack
      ? await mutate(() => api.put<Rack>(`/racks/${rack.id}`, body), { success: `Armoire ${values.reference} mise à jour`, form })
      : await mutate(() => api.post<Rack>("/racks", body), { success: `Armoire ${values.reference} ajoutée`, form });
    if (result.ok) onOpenChange(false);
  }

  const c = form.control;
  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      form={form}
      onSubmit={onSubmit}
      icon={Server}
      title={rack ? "Modifier une armoire" : "Ajouter une armoire"}
      description={rack ? `Modifiez les champs de l'armoire ${rack.reference}.` : "Remplissez les champs pour ajouter une nouvelle armoire."}
      submitLabel={rack ? "Mettre à jour" : "Ajouter"}
      className="max-w-[540px]"
    >
      <SelectField
        control={c}
        name="datacenterId"
        label="Centre de données"
        required
        options={datacenters.map((d) => ({ value: String(d.id), label: d.name }))}
      />
      <TextField control={c} name="reference" label="Référence" required />
      <FormItem className="col-span-2 sm:col-span-1">
        <FormLabel>Capacité (unités)</FormLabel>
        <Input value={rack?.capacityUnits ?? 42} readOnly />
      </FormItem>
      <TextField control={c} name="maxTemperature" label="Température max (°C)" type="number" required half />
      <SelectField
        control={c}
        name="state"
        label="État"
        required
        placeholder="Choisir un état"
        options={RACK_STATES.map((s) => ({ value: s, label: STATE_LABELS[s] }))}
      />
    </FormDialog>
  );
}
