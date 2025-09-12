"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Database } from "lucide-react";
import { useForm } from "react-hook-form";

import { FormDialog } from "@/components/common/form-dialog";
import { SelectField, TextField } from "@/components/form/fields";
import { useApiMutation } from "@/hooks/use-api-mutation";
import { api } from "@/lib/api/client";
import { ALL_STATES, BAY_TYPES, RAID_LEVELS, STATE_LABELS, raidLabel } from "@/lib/labels";
import {
  storageBayDefaults,
  storageBaySchema,
  toStorageBayRequest,
  type StorageBayFormInput,
  type StorageBayFormValues,
} from "@/lib/schemas/storage-bay";
import type { StorageBay } from "@/lib/types/inventory";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  bay?: StorageBay;
}

export function StorageBayFormDialog({ open, onOpenChange, bay }: Props) {
  const mutate = useApiMutation();
  const form = useForm<StorageBayFormInput, unknown, StorageBayFormValues>({
    resolver: zodResolver(storageBaySchema),
    defaultValues: storageBayDefaults(bay),
  });

  useEffect(() => {
    if (open) form.reset(storageBayDefaults(bay));
  }, [open, bay, form]);

  async function onSubmit(values: StorageBayFormValues) {
    const body = toStorageBayRequest(values);
    const result = bay
      ? await mutate(() => api.put<StorageBay>(`/storage-bays/${bay.id}`, body), { success: `Baie ${values.reference} mise à jour`, form })
      : await mutate(() => api.post<StorageBay>("/storage-bays", body), { success: `Baie ${values.reference} ajoutée`, form });
    if (result.ok) onOpenChange(false);
  }

  const c = form.control;
  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      form={form}
      onSubmit={onSubmit}
      icon={Database}
      title={bay ? `Modifier la baie ${bay.reference}` : "Ajouter une baie"}
      description={bay ? "Formulaire pré-rempli : modifiez puis enregistrez." : "Renseignez les caractéristiques de la baie de stockage."}
      submitLabel={bay ? "Enregistrer" : "Ajouter"}
    >
      <TextField control={c} name="reference" label="Référence" placeholder="ex : BAIE-1300" required half />
      <TextField control={c} name="brand" label="Marque" required half />
      <TextField control={c} name="purchaseDate" label="Date d'achat" type="date" />
      <SelectField control={c} name="state" label="État" required half options={ALL_STATES.map((s) => ({ value: s, label: STATE_LABELS[s] }))} />
      <TextField control={c} name="maxDisks" label="Capacité (nb disques)" type="number" required half />
      <SelectField control={c} name="bayType" label="Type" required half options={BAY_TYPES.map((t) => ({ value: t, label: t }))} />
      <SelectField control={c} name="raidLevel" label="RAID" required half options={RAID_LEVELS.map((r) => ({ value: r, label: raidLabel(r) }))} />
      <TextField control={c} name="technology" label="Technologie" placeholder="Flash, HDD, hybride…" required half />
      <TextField control={c} name="interfaces" label="Interfaces" placeholder="iSCSI, FC…" required half />
    </FormDialog>
  );
}
