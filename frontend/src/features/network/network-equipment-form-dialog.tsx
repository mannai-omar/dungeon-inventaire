"use client";

import { useEffect, useState } from "react";
import { Wifi } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";

import { FormDialog } from "@/components/common/form-dialog";
import { FormSection, SelectField, TextField } from "@/components/form/fields";
import { useApiMutation } from "@/hooks/use-api-mutation";
import { api } from "@/lib/api/client";
import { ALL_STATES, NETWORK_TYPES, NETWORK_TYPE_LABELS, STATE_LABELS } from "@/lib/labels";
import {
  networkEquipmentDefaults,
  networkEquipmentSchema,
  toNetworkEquipmentRequest,
  type NetworkEquipmentFormInput,
  type NetworkEquipmentFormValues,
} from "@/lib/schemas/network-equipment";
import type { Datacenter, NetworkEquipment, Rack, RackUnit } from "@/lib/types/inventory";
import { formResolver } from "@/lib/schemas/helpers";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  equipment?: NetworkEquipment;
  datacenters: Datacenter[];
  racks: Rack[];
}

export function NetworkEquipmentFormDialog({ open, onOpenChange, equipment, datacenters, racks }: Props) {
  const mutate = useApiMutation();
  const form = useForm<NetworkEquipmentFormInput, unknown, NetworkEquipmentFormValues>({
    resolver: formResolver(networkEquipmentSchema),
    defaultValues: networkEquipmentDefaults(equipment),
  });
  const [datacenterId, rackId] = useWatch({ control: form.control, name: ["datacenterId", "rackId"] });
  const [units, setUnits] = useState<RackUnit[]>([]);

  useEffect(() => {
    if (open) form.reset(networkEquipmentDefaults(equipment));
  }, [open, equipment, form]);

  // Unités libres de l'armoire choisie (plus l'unité actuelle de l'équipement modifié).
  useEffect(() => {
    if (!rackId) {
      setUnits([]);
      return;
    }
    let cancelled = false;
    api
      .get<RackUnit[]>(`/racks/${rackId}/units`)
      .then((all) => {
        if (cancelled) return;
        setUnits(all.filter((u) => !u.equipment || u.equipment.id === equipment?.id).sort((a, b) => a.position - b.position));
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [rackId, equipment?.id]);

  async function onSubmit(values: NetworkEquipmentFormValues) {
    const body = toNetworkEquipmentRequest(values);
    const result = equipment
      ? await mutate(() => api.put<NetworkEquipment>(`/network-equipments/${equipment.id}`, body), { success: `${values.reference} mis à jour`, form })
      : await mutate(() => api.post<NetworkEquipment>("/network-equipments", body), { success: `${values.reference} ajouté`, form });
    if (result.ok) onOpenChange(false);
  }

  const c = form.control;
  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      form={form}
      onSubmit={onSubmit}
      icon={Wifi}
      title={equipment ? `Modifier ${equipment.reference}` : "Ajouter un équipement"}
      description={`Remplissez les champs ci-dessous pour ${equipment ? "modifier cet équipement." : "ajouter un équipement réseau."}`}
      submitLabel={equipment ? "Enregistrer" : "Ajouter"}
    >
      <FormSection>Informations générales</FormSection>
      <TextField control={c} name="reference" label="Référence" placeholder="ex : AP-460" required half />
      <TextField control={c} name="brand" label="Marque" required half />
      <FormSection>Spécifications techniques</FormSection>
      <TextField control={c} name="purchaseDate" label="Date d'achat" type="date" half />
      <SelectField control={c} name="networkType" label="Type" required half options={NETWORK_TYPES.map((t) => ({ value: t, label: NETWORK_TYPE_LABELS[t] }))} />
      <SelectField control={c} name="state" label="État" required options={ALL_STATES.map((s) => ({ value: s, label: STATE_LABELS[s] }))} />
      <FormSection>Emplacement (optionnel)</FormSection>
      <SelectField
        control={c}
        name="datacenterId"
        label="Centre de données"
        placeholder="—"
        options={datacenters.map((d) => ({ value: String(d.id), label: d.name }))}
        onValueChange={() => {
          form.setValue("rackId", "");
          form.setValue("unitId", "");
        }}
      />
      <SelectField
        control={c}
        name="rackId"
        label="Armoire"
        placeholder="—"
        half
        disabled={!datacenterId}
        options={racks.filter((r) => String(r.datacenterId) === datacenterId).map((r) => ({ value: String(r.id), label: r.reference }))}
        onValueChange={() => form.setValue("unitId", "")}
      />
      <SelectField
        control={c}
        name="unitId"
        label="Unité"
        placeholder="—"
        half
        disabled={!rackId}
        options={units.map((u) => ({ value: String(u.id), label: `${u.reference} · ${u.description}` }))}
      />
    </FormDialog>
  );
}
