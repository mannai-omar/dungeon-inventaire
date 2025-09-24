"use client";

import { useEffect } from "react";
import { Database } from "lucide-react";
import { useForm } from "react-hook-form";

import { FormDialog } from "@/components/common/form-dialog";
import { TextField, TextareaField } from "@/components/form/fields";
import { useApiMutation } from "@/hooks/use-api-mutation";
import { api } from "@/lib/api/client";
import {
  datacenterDefaults,
  datacenterSchema,
  toDatacenterRequest,
  type DatacenterFormInput,
  type DatacenterFormValues,
} from "@/lib/schemas/datacenter";
import type { Datacenter } from "@/lib/types/inventory";
import { formResolver } from "@/lib/schemas/helpers";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Datacenter à modifier ; absent pour une création. */
  datacenter?: Datacenter;
}

export function DatacenterFormDialog({ open, onOpenChange, datacenter }: Props) {
  const mutate = useApiMutation();
  const form = useForm<DatacenterFormInput, unknown, DatacenterFormValues>({
    resolver: formResolver(datacenterSchema),
    defaultValues: datacenterDefaults(datacenter),
  });

  useEffect(() => {
    if (open) form.reset(datacenterDefaults(datacenter));
  }, [open, datacenter, form]);

  async function onSubmit(values: DatacenterFormValues) {
    const body = toDatacenterRequest(values);
    const result = datacenter
      ? await mutate(() => api.put<Datacenter>(`/datacenters/${datacenter.id}`, body), { success: `Datacenter ${values.name} mis à jour`, form })
      : await mutate(() => api.post<Datacenter>("/datacenters", body), { success: `Datacenter ${values.name} ajouté`, form });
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
      title={datacenter ? "Modifier le datacenter" : "Ajouter un datacenter"}
      description={datacenter ? "Modifiez les informations puis enregistrez." : "Renseignez les informations du nouveau centre de données."}
      submitLabel={datacenter ? "Enregistrer" : "Ajouter"}
    >
      <TextField control={c} name="name" label="Nom" required />
      <TextField control={c} name="address" label="Adresse" required />
      <TextField control={c} name="technicalContact" label="Contact technique" type="email" placeholder="noc@exemple.tn" half />
      <TextField control={c} name="serverCapacity" label="Capacité (serveurs)" type="number" required half />
      <TextareaField control={c} name="description" label="Description" />
      <TextField control={c} name="openedOn" label="Date de création" type="date" />
      <TextField control={c} name="latitude" label="Latitude" type="number" placeholder="36.8665" required half />
      <TextField control={c} name="longitude" label="Longitude" type="number" placeholder="10.1647" required half />
    </FormDialog>
  );
}
